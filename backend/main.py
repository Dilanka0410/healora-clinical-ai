import io
import os
import cv2
import base64
import numpy as np
import tensorflow as tf
from PIL import Image
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Skin Lesion Multimodal AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = os.path.join(os.path.dirname(__file__), "models", "densenet_multimodal_model.keras")
CLASSES = ['nv', 'mel', 'bkl', 'bcc', 'akiec', 'vasc', 'df']

CLASS_INFO = {
    'nv': {'name': 'Melanocytic Nevus', 'risk': 'Low (Benign)'},
    'mel': {'name': 'Melanoma', 'risk': 'Critical (Malignant)'},
    'bkl': {'name': 'Benign Keratosis', 'risk': 'Low (Benign)'},
    'bcc': {'name': 'Basal Cell Carcinoma', 'risk': 'High (Malignant)'},
    'akiec': {'name': 'Actinic Keratosis', 'risk': 'Moderate (Pre-cancerous)'},
    'vasc': {'name': 'Vascular Lesion', 'risk': 'Low (Benign)'},
    'df': {'name': 'Dermatofibroma', 'risk': 'Low (Benign)'}
}

LOCALIZATIONS = [
    'abdomen', 'acral', 'back', 'chest', 'ear', 'face', 'foot',
    'genital', 'hand', 'lower extremity', 'neck', 'scalp', 'trunk',
    'unknown', 'upper extremity'
]
LOC_TO_IDX = {loc: i for i, loc in enumerate(LOCALIZATIONS)}

# Load Trained DenseNet Model
try:
    print(f"⏳ Loading Keras model from: {MODEL_PATH}")
    model = tf.keras.models.load_model(MODEL_PATH, compile=False)
    print("✅ Model loaded successfully.")
except Exception as e:
    model = None
    print(f"⚠️ Model load error: {e}")

def is_valid_dermoscopy(image_np: np.ndarray) -> bool:
    """
    Live Webcam සහ Mobile Scans වලට අනුකූල වන පරිදි threshold relax කර ඇත.
    """
    try:
        hsv = cv2.cvtColor(image_np, cv2.COLOR_RGB2HSV)
        lower_skin = np.array([0, 8, 35], dtype=np.uint8)
        upper_skin = np.array([50, 255, 255], dtype=np.uint8)
        mask = cv2.inRange(hsv, lower_skin, upper_skin)
        skin_ratio = np.sum(mask > 0) / (image_np.shape[0] * image_np.shape[1])

        # Webcam indoor lighting සහ closeups සඳහා අවම 5% සමේ වර්ණය තිබීම ප්‍රමාණවත් වේ
        if skin_ratio < 0.05:
            return False

        r_mean = np.mean(image_np[:, :, 0])
        g_mean = np.mean(image_np[:, :, 1])
        b_mean = np.mean(image_np[:, :, 2])

        # සාමාන්‍ය සමට වඩා අහස හෝ පරිසරයේ කොළ පැහැය අධිකදැයි පරීක්ෂාව
        if b_mean > (r_mean * 1.45) or g_mean > (r_mean * 1.55):
            return False

        return True
    except Exception:
        return True

def apply_dull_razor(image_np: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (17, 17))
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    _, thresh = cv2.threshold(blackhat, 10, 255, cv2.THRESH_BINARY)
    return cv2.inpaint(image_np, thresh, inpaintRadius=3, flags=cv2.INPAINT_TELEA)

def vectorize_metadata(age: float, sex: str, localization: str) -> np.ndarray:
    meta = np.zeros((1, 19), dtype=np.float32)
    meta[0, 0] = float(age) / 100.0
    s = str(sex).strip().lower()
    if s == 'female': meta[0, 1] = 1.0
    elif s == 'male': meta[0, 2] = 1.0
    
    idx = LOC_TO_IDX.get(str(localization).strip().lower(), LOC_TO_IDX['unknown'])
    meta[0, 3 + idx] = 1.0
    return meta

def generate_multimodal_gradcam(model, img_tensor, meta_tensor, pred_index, raw_clean_img):
    try:
        target_layer = None
        densenet_submodel = None

        for layer in model.layers:
            if 'densenet' in layer.name.lower() or isinstance(layer, tf.keras.Model):
                densenet_submodel = layer
                break

        if densenet_submodel:
            for l in reversed(densenet_submodel.layers):
                if isinstance(l, tf.keras.layers.Conv2D) or 'conv' in l.name.lower() or 'relu' in l.name.lower():
                    target_layer = l
                    break
        else:
            for l in reversed(model.layers):
                if isinstance(l, tf.keras.layers.Conv2D) or 'conv' in l.name.lower():
                    target_layer = l
                    break

        if target_layer is None:
            for layer in reversed(model.layers):
                if len(layer.output_shape) == 4:
                    target_layer = layer
                    break

        if target_layer is None:
            return None

        grad_model = tf.keras.models.Model(
            inputs=model.inputs,
            outputs=[target_layer.output, model.output]
        )

        with tf.GradientTape() as tape:
            img_in = tf.cast(img_tensor, tf.float32)
            meta_in = tf.cast(meta_tensor, tf.float32)
            conv_outputs, predictions = grad_model({'image_input': img_in, 'metadata_input': meta_in})
            loss = predictions[:, pred_index]

        grads = tape.gradient(loss, conv_outputs)
        if grads is None:
            return None

        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        conv_outputs = conv_outputs[0]
        heatmap = conv_outputs @ pooled_grads[..., tf.newaxis]
        heatmap = tf.squeeze(heatmap)

        heatmap = tf.maximum(heatmap, 0) / (tf.math.reduce_max(heatmap) + 1e-10)
        heatmap = heatmap.numpy()

        heatmap_resized = cv2.resize(heatmap, (224, 224))
        heatmap_color = np.uint8(255 * heatmap_resized)
        heatmap_color = cv2.applyColorMap(heatmap_color, cv2.COLORMAP_JET)
        heatmap_color = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)

        orig_resized = cv2.resize(raw_clean_img, (224, 224))
        overlay = cv2.addWeighted(orig_resized, 0.65, heatmap_color, 0.35, 0)

        _, buffer = cv2.imencode('.png', cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR))
        base64_str = base64.b64encode(buffer).decode('utf-8')
        return f"data:image/png;base64,{base64_str}"
    except Exception as e:
        print(f"⚠️ Grad-CAM failed: {e}")
        return None

@app.get("/")
def health_check():
    return {"status": "online", "model_loaded": model is not None}

@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    age: float = Form(45.0),
    sex: str = Form("unknown"),
    localization: str = Form("unknown")
):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded on server.")

    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents)).convert("RGB")
        img_np = np.array(pil_img)

        # 1. Guardrail Validation Check
        if not is_valid_dermoscopy(img_np):
            raise HTTPException(
                status_code=400,
                detail="Invalid image. The uploaded photo does not appear to be a clinical skin scan. Please ensure the camera is close to the skin lesion with uniform lighting."
            )

        # 2. Preprocessing & DullRazor Hair Suppression
        clean_img = apply_dull_razor(img_np)
        resized = cv2.resize(clean_img, (224, 224))
        base_tensor = resized.astype(np.float32) / 255.0
        meta_vec = vectorize_metadata(age, sex, localization)

        # 3. 5-Fold Test-Time Augmentation (TTA)
        tta_variants = [
            base_tensor,
            np.fliplr(base_tensor),
            np.flipud(base_tensor),
            np.clip(base_tensor * 1.08, 0.0, 1.0),
            np.clip(base_tensor * 0.92, 0.0, 1.0)
        ]

        batch_imgs = np.stack(tta_variants, axis=0)
        batch_meta = np.repeat(meta_vec, repeats=5, axis=0)

        preds = model.predict({'image_input': batch_imgs, 'metadata_input': batch_meta}, verbose=0)
        mean_preds = np.mean(preds, axis=0)

        pred_idx = int(np.argmax(mean_preds))
        pred_code = CLASSES[pred_idx]
        confidence = float(mean_preds[pred_idx]) * 100

        # 4. Grad-CAM Calculation
        single_img_tensor = np.expand_dims(base_tensor, axis=0)
        gradcam_overlay = generate_multimodal_gradcam(
            model=model,
            img_tensor=single_img_tensor,
            meta_tensor=meta_vec,
            pred_index=pred_idx,
            raw_clean_img=clean_img
        )

        breakdown = []
        for i, c in enumerate(CLASSES):
            breakdown.append({
                "code": c,
                "label": CLASS_INFO[c]['name'],
                "risk": CLASS_INFO[c]['risk'],
                "probability": round(float(mean_preds[i]) * 100, 2)
            })
        breakdown.sort(key=lambda x: x['probability'], reverse=True)

        return {
            "prediction": {
                "code": pred_code,
                "diagnosis": CLASS_INFO[pred_code]['name'],
                "risk_level": CLASS_INFO[pred_code]['risk'],
                "confidence": round(confidence, 2)
            },
            "class_probabilities": breakdown,
            "heatmap_overlay": gradcam_overlay
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))