"""
Convert Healora PRO's Keras models (Multimodal DenseNet-121 + MobileNetV2 Gatekeeper)
to lightweight ONNX artifacts for low-RAM (<200MB RSS) production inference with onnxruntime.

Usage:
    python convert_to_onnx.py
"""

import json
import os
import tempfile
import zipfile
from pathlib import Path

import keras
import numpy as np
import onnxruntime as ort
import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, decode_predictions

MODELS_DIR = Path(__file__).resolve().parent / "models"
KERAS_MODEL_PATH = MODELS_DIR / "densenet_multimodal_model.keras"
DIAG_ONNX_PATH = MODELS_DIR / "diagnostic_model.onnx"
HEAD_WEIGHTS_PATH = MODELS_DIR / "gradcam_head_weights.npz"
GATEKEEPER_ONNX_PATH = MODELS_DIR / "gatekeeper_model.onnx"
IMAGENET_CLASSES_PATH = MODELS_DIR / "imagenet_classes.json"


def _strip_quantization_config(obj):
    if isinstance(obj, dict):
        obj.pop("quantization_config", None)
        for v in obj.values():
            _strip_quantization_config(v)
    elif isinstance(obj, list):
        for item in obj:
            _strip_quantization_config(item)


def load_keras_diagnostic_model(model_path: Path):
    if not model_path.exists():
        raise FileNotFoundError(f"Keras model not found at {model_path}")

    temp_fd, temp_path = tempfile.mkstemp(suffix=".keras")
    os.close(temp_fd)
    try:
        with zipfile.ZipFile(model_path, "r") as zin, zipfile.ZipFile(temp_path, "w") as zout:
            for item in zin.infolist():
                if item.filename == "config.json":
                    cfg = json.loads(zin.read(item.filename).decode("utf-8"))
                    _strip_quantization_config(cfg)
                    zout.writestr(item.filename, json.dumps(cfg).encode("utf-8"))
                else:
                    zout.writestr(item, zin.read(item.filename))
        return keras.models.load_model(temp_path, compile=False, safe_mode=False)
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)


def compute_numpy_gradcam(head_weights: dict, conv_features: np.ndarray, meta_features: np.ndarray, pred_index: int) -> np.ndarray:
    """Exact NumPy Grad-CAM across the DenseNet classifier head (no TF/Torch needed at runtime)."""
    gap = np.mean(conv_features.astype(np.float32), axis=(1, 2))  # (1, 1024)
    inv_std = 1.0 / np.sqrt(head_weights["bn_var"] + float(head_weights["bn_eps"]))
    bn_out = (gap - head_weights["bn_mean"]) * inv_std * head_weights["bn_gamma"] + head_weights["bn_beta"]

    z_dense = bn_out @ head_weights["dense_W"] + head_weights["dense_b"]
    h_dense = np.maximum(z_dense, 0.0)

    merged = np.concatenate([h_dense, meta_features.astype(np.float32)], axis=-1)
    z_dense3 = merged @ head_weights["dense3_W"] + head_weights["dense3_b"]
    h_dense3 = np.maximum(z_dense3, 0.0)

    logits = h_dense3 @ head_weights["pred_W"] + head_weights["pred_b"]
    shifted = logits - np.max(logits, axis=-1, keepdims=True)
    exp_logits = np.exp(shifted)
    probs = exp_logits / np.sum(exp_logits, axis=-1, keepdims=True)

    # Exact gradient of softmax(logits)[:, pred_index] w.r.t. logits
    p_k = float(probs[0, pred_index])
    d_logits = -p_k * probs
    d_logits[0, pred_index] += p_k

    d_h_dense3 = d_logits @ head_weights["pred_W"].T
    d_z_dense3 = d_h_dense3 * (z_dense3 > 0.0)

    d_merged = d_z_dense3 @ head_weights["dense3_W"].T
    img_branch_dim = head_weights["dense_W"].shape[1]
    d_h_dense = d_merged[:, :img_branch_dim]
    d_z_dense = d_h_dense * (z_dense > 0.0)

    d_bn_out = d_z_dense @ head_weights["dense_W"].T
    d_gap = d_bn_out * head_weights["bn_gamma"] * inv_std

    spatial_elements = float(conv_features.shape[1] * conv_features.shape[2])
    pooled_grads = d_gap[0] / spatial_elements  # (1024,)

    heatmap = np.tensordot(conv_features[0], pooled_grads, axes=([2], [0]))
    heatmap = np.maximum(heatmap, 0.0)
    max_val = float(np.max(heatmap))
    if max_val > 0.0:
        heatmap = heatmap / (max_val + 1e-10)
    return heatmap.astype(np.float32)


def export_diagnostic_model():
    print(f"Loading Keras diagnostic model from {KERAS_MODEL_PATH}...")
    diag_model = load_keras_diagnostic_model(KERAS_MODEL_PATH)

    conv_layer = diag_model.get_layer("relu")
    meta_layer = diag_model.get_layer("dense_2")

    export_model = keras.Model(
        inputs=diag_model.inputs,
        outputs=[diag_model.output, conv_layer.output, meta_layer.output],
        name="healora_diagnostic_onnx",
    )
    export_model(
        {
            "image_input": np.zeros((1, 224, 224, 3), dtype=np.float32),
            "metadata_input": np.zeros((1, 19), dtype=np.float32),
        },
        training=False,
    )

    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Exporting diagnostic ONNX model to {DIAG_ONNX_PATH}...")
    export_model.export(str(DIAG_ONNX_PATH), format="onnx")

    # Save classifier head weights for TensorFlow-free NumPy Grad-CAM
    bn = diag_model.get_layer("batch_normalization")
    dense = diag_model.get_layer("dense")
    dense_3 = diag_model.get_layer("dense_3")
    pred_layer = diag_model.get_layer("prediction")

    bn_gamma, bn_beta, bn_mean, bn_var = bn.get_weights()
    dense_W, dense_b = dense.get_weights()
    dense3_W, dense3_b = dense_3.get_weights()
    pred_W, pred_b = pred_layer.get_weights()

    head_weights = {
        "bn_gamma": bn_gamma.astype(np.float32),
        "bn_beta": bn_beta.astype(np.float32),
        "bn_mean": bn_mean.astype(np.float32),
        "bn_var": bn_var.astype(np.float32),
        "bn_eps": np.array(float(getattr(bn, "epsilon", 1e-3)), dtype=np.float32),
        "dense_W": dense_W.astype(np.float32),
        "dense_b": dense_b.astype(np.float32),
        "dense3_W": dense3_W.astype(np.float32),
        "dense3_b": dense3_b.astype(np.float32),
        "pred_W": pred_W.astype(np.float32),
        "pred_b": pred_b.astype(np.float32),
    }
    np.savez(str(HEAD_WEIGHTS_PATH), **head_weights)

    # Verify ONNX parity and Grad-CAM parity
    rng = np.random.default_rng(42)
    test_img = rng.uniform(0.0, 1.0, size=(1, 224, 224, 3)).astype(np.float32)
    test_meta = np.zeros((1, 19), dtype=np.float32)
    test_meta[0, 0] = 0.45
    test_meta[0, 2] = 1.0
    test_meta[0, 5] = 1.0

    keras_preds, keras_conv, keras_meta = export_model(
        {"image_input": test_img, "metadata_input": test_meta},
        training=False,
    )
    keras_preds = keras_preds.numpy()
    keras_conv = keras_conv.numpy()
    keras_meta = keras_meta.numpy()

    sess = ort.InferenceSession(str(DIAG_ONNX_PATH), providers=["CPUExecutionProvider"])
    input_names = [inp.name for inp in sess.get_inputs()]
    feed = {}
    for name in input_names:
        if "image" in name.lower():
            feed[name] = test_img
        else:
            feed[name] = test_meta
    ort_preds, ort_conv, ort_meta = sess.run(None, feed)

    pred_diff = float(np.max(np.abs(keras_preds - ort_preds)))
    conv_diff = float(np.max(np.abs(keras_conv - ort_conv)))
    print(f"Diagnostic ONNX inputs: {input_names}")
    print(f"Diagnostic ONNX parity -> pred max diff: {pred_diff:.2e}, conv max diff: {conv_diff:.2e}")
    assert pred_diff < 1e-4, f"Prediction mismatch too large: {pred_diff}"

    # Verify NumPy Grad-CAM vs TF GradientTape Grad-CAM
    pred_idx = int(np.argmax(ort_preds[0]))
    np_cam = compute_numpy_gradcam(head_weights, ort_conv, ort_meta, pred_idx)

    conv_var = tf.cast(keras_conv, tf.float32)
    meta_var = tf.cast(keras_meta, tf.float32)
    with tf.GradientTape() as tape:
        tape.watch(conv_var)
        x_h = diag_model.get_layer("global_average_pooling2d")(conv_var)
        x_h = bn(x_h, training=False)
        x_h = dense(x_h)
        x_h = diag_model.get_layer("dropout")(x_h, training=False)
        merged = diag_model.get_layer("concatenate")([x_h, meta_var])
        x_h = dense_3(merged)
        x_h = diag_model.get_layer("dropout_1")(x_h, training=False)
        preds_tf = pred_layer(x_h)
        loss = preds_tf[:, pred_idx]
    grads = tape.gradient(loss, conv_var)
    pooled = tf.reduce_mean(grads, axis=(0, 1, 2))
    tf_cam = tf.squeeze(conv_var[0] @ pooled[..., tf.newaxis])
    tf_cam = (tf.maximum(tf_cam, 0) / (tf.math.reduce_max(tf_cam) + 1e-10)).numpy()
    cam_diff = float(np.max(np.abs(tf_cam - np_cam)))
    print(f"Grad-CAM NumPy vs TF GradientTape max diff: {cam_diff:.2e}")
    assert cam_diff < 1e-4, f"Grad-CAM mismatch too large: {cam_diff}"

    diag_mb = DIAG_ONNX_PATH.stat().st_size / (1024 * 1024)
    head_kb = HEAD_WEIGHTS_PATH.stat().st_size / 1024
    print(f"Saved {DIAG_ONNX_PATH.name} ({diag_mb:.2f} MB) + {HEAD_WEIGHTS_PATH.name} ({head_kb:.1f} KB)")


def export_gatekeeper_model():
    print("Loading Keras MobileNetV2 gatekeeper...")
    gk_model = MobileNetV2(weights="imagenet")
    gk_model(np.zeros((1, 224, 224, 3), dtype=np.float32), training=False)

    print(f"Exporting gatekeeper ONNX model to {GATEKEEPER_ONNX_PATH}...")
    gk_model.export(str(GATEKEEPER_ONNX_PATH), format="onnx")

    # Export 1000 ImageNet class names without needing TensorFlow at runtime
    eye = np.eye(1000, dtype=np.float32)
    decoded = decode_predictions(eye, top=1)
    class_labels = [entry[0][1] for entry in decoded]
    IMAGENET_CLASSES_PATH.write_text(json.dumps(class_labels), encoding="utf-8")

    # Verify ONNX parity
    rng = np.random.default_rng(7)
    test_x = rng.uniform(-1.0, 1.0, size=(1, 224, 224, 3)).astype(np.float32)
    keras_gk = gk_model(test_x, training=False).numpy()

    sess = ort.InferenceSession(str(GATEKEEPER_ONNX_PATH), providers=["CPUExecutionProvider"])
    inp_name = sess.get_inputs()[0].name
    ort_gk = sess.run(None, {inp_name: test_x})[0]
    gk_diff = float(np.max(np.abs(keras_gk - ort_gk)))
    print(f"Gatekeeper ONNX input: {inp_name}, parity max diff: {gk_diff:.2e}")
    assert gk_diff < 1e-4, f"Gatekeeper mismatch too large: {gk_diff}"

    gk_mb = GATEKEEPER_ONNX_PATH.stat().st_size / (1024 * 1024)
    print(f"Saved {GATEKEEPER_ONNX_PATH.name} ({gk_mb:.2f} MB) + {IMAGENET_CLASSES_PATH.name}")


if __name__ == "__main__":
    export_diagnostic_model()
    export_gatekeeper_model()
    print("All models converted and verified successfully.")
