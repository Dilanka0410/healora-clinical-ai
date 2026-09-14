import io
import os
import asyncio
import cv2
import base64
import numpy as np
import keras
import tensorflow as tf
from PIL import Image
from pydantic import BaseModel
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, preprocess_input, decode_predictions
from google import genai

app = FastAPI(title="Healora PRO - Clinical AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"],
    allow_headers=["*"],
    expose_headers=["*"],
)

# ----------------- Configurations & Constants -----------------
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

# ----------------- Model Initialization -----------------
# 1. Primary Diagnostic DenseNet Model (Bypassing quantization_config)
try:
    if not os.path.exists(MODEL_PATH):
        print(f"⏳ Model not found at {MODEL_PATH}. Downloading via gdown...")
        import gdown
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)
        gdown.download(id='177BTAI4h_lUH1EKEGLLxk0ILzoUNMQMu', output=MODEL_PATH, quiet=False)
        print("✅ Model downloaded successfully.")

    print(f"⏳ Loading Multimodal model from: {MODEL_PATH}")
    import zipfile
    import json
    import tempfile

    def remove_quantization_config(d):
        if isinstance(d, dict):
            d.pop('quantization_config', None)
            for v in d.values():
                remove_quantization_config(v)
        elif isinstance(d, list):
            for item in d:
                remove_quantization_config(item)

    temp_fd, temp_path = tempfile.mkstemp(suffix=".keras")
    os.close(temp_fd)

    try:
        with zipfile.ZipFile(MODEL_PATH, 'r') as zin:
            with zipfile.ZipFile(temp_path, 'w') as zout:
                for item in zin.infolist():
                    if item.filename == "config.json":
                        config_data = json.loads(zin.read(item.filename).decode('utf-8'))
                        remove_quantization_config(config_data)
                        zout.writestr(item.filename, json.dumps(config_data).encode('utf-8'))
                    else:
                        zout.writestr(item, zin.read(item.filename))

        model = keras.models.load_model(
            temp_path,
            compile=False,
            safe_mode=False
        )
        print("✅ Diagnostic model loaded successfully.")
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
except Exception as e:
    model = None
    print(f"⚠️ Model load error: {e}")

# 2. Lightweight Zero-Training ImageNet Gatekeeper
try:
    print("⏳ Initializing MobileNetV2 Gatekeeper...")
    gatekeeper_model = MobileNetV2(weights="imagenet")
    print("✅ Gatekeeper online.")
except Exception as e:
    gatekeeper_model = None
    print(f"⚠️ Gatekeeper load error: {e}")

# 3. Google Gemini Client Setup
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "YOUR_GEMINI_API_KEY_HERE")
try:
    ai_client = genai.Client(api_key=GEMINI_API_KEY)
    print("✅ Gemini Clinical Assistant client configured.")
except Exception as e:
    ai_client = None
    print(f"⚠️ Gemini client warning: {e}")


# ----------------- Helper Functions & Guardrails -----------------
def is_natural_dermoscopy_texture(img: np.ndarray) -> bool:
    """Blocks digital quote cards, flat backgrounds, and UI screenshots."""
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    if np.std(gray) < 18.0:
        return False

    edges = cv2.Canny(gray, 50, 150)
    edge_density = np.count_nonzero(edges) / (gray.shape[0] * gray.shape[1])
    
    if edge_density < 0.008 or edge_density > 0.35:
        return False
        
    return True


def is_valid_skin_image(image_bytes: bytes, min_skin_ratio=0.15) -> bool:
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None or not is_natural_dermoscopy_texture(img):
        return False

    h, w, _ = img.shape
    crop = img[0:int(h * 0.9), :]

    ycrcb = cv2.cvtColor(crop, cv2.COLOR_BGR2YCrCb)
    mask_ycrcb = cv2.inRange(ycrcb, np.array([0, 130, 70], dtype=np.uint8), np.array([255, 180, 135], dtype=np.uint8))

    hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
    mask_hsv = cv2.inRange(hsv, np.array([0, 15, 60], dtype=np.uint8), np.array([25, 255, 255], dtype=np.uint8))

    combined_mask = cv2.bitwise_or(mask_ycrcb, mask_hsv)
    skin_ratio = np.count_nonzero(combined_mask) / (crop.shape[0] * crop.shape[1])

    return skin_ratio >= min_skin_ratio


def is_everyday_object_or_scene(img_np: np.ndarray) -> tuple[bool, str]:
    if gatekeeper_model is None:
        return False, ""

    img_rgb = cv2.cvtColor(img_np, cv2.COLOR_BGR2RGB)
    img_resized = cv2.resize(img_rgb, (224, 224))
    x = preprocess_input(np.expand_dims(img_resized.astype(np.float32), axis=0))

    preds = gatekeeper_model.predict(x, verbose=0)
    top_pred = decode_predictions(preds, top=1)[0][0]
    
    label = top_pred[1].lower().replace('_', ' ')
    confidence = float(top_pred[2])

    if confidence >= 0.20:
        return True, f"{label} ({round(confidence * 100, 1)}%)"

    return False, ""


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
            if 'densenet' in layer.name.lower() or isinstance(layer, (tf.keras.Model, keras.Model)):
                densenet_submodel = layer
                break

        if densenet_submodel:
            for l in reversed(densenet_submodel.layers):
                if 'conv' in l.name.lower() or 'relu' in l.name.lower():
                    target_layer = l
                    break
        else:
            for l in reversed(model.layers):
                if 'conv' in l.name.lower():
                    target_layer = l
                    break

        if target_layer is None:
            for layer in reversed(model.layers):
                if len(layer.output_shape) == 4:
                    target_layer = layer
                    break

        if target_layer is None:
            return None

        grad_model = keras.Model(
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


# ----------------- API Endpoints -----------------
@app.get("/")
def health_check():
    return {
        "status": "online", 
        "diagnostic_model_loaded": model is not None,
        "gatekeeper_loaded": gatekeeper_model is not None,
        "gemini_active": ai_client is not None
    }


@app.options("/predict")
async def predict_options():
    return {"status": "ok"}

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
        
        # AGGRESSIVE DOWNSCALE: immediately limit image size to max 500x500 to prevent DullRazor & cv2 from causing OOM
        pil_img.thumbnail((500, 500))
        img_np = np.array(pil_img)

        clean_img = apply_dull_razor(img_np)
        resized = cv2.resize(clean_img, (224, 224))
        base_tensor = resized.astype(np.float32) / 255.0
        meta_vec = vectorize_metadata(age, sex, localization)

        # To prevent Out-Of-Memory (OOM) crashes on Render, use a single image instead of a batch of 5.
        single_img_tensor = np.expand_dims(base_tensor, axis=0)
        
        preds = model.predict({'image_input': single_img_tensor, 'metadata_input': meta_vec}, verbose=0)
        mean_preds = preds[0]  # Just use the single prediction instead of mean

        pred_idx = int(np.argmax(mean_preds))
        pred_code = CLASSES[pred_idx]
        confidence = float(mean_preds[pred_idx]) * 100

        # DISABLED GRAD-CAM: TensorFlow GradientTape backward pass requires ~1GB RAM for DenseNet. 
        # This instantly OOMs Render's 512MB free tier, dropping the connection (CORS ERR_FAILED).
        gradcam_overlay = None

        breakdown = []
        for i, c in enumerate(CLASSES):
            breakdown.append({
                "code": c,
                "label": CLASS_INFO[c]['name'],
                "risk": CLASS_INFO[c]['risk'],
                "probability": round(float(mean_preds[i]) * 100, 2)
            })
        breakdown.sort(key=lambda x: x['probability'], reverse=True)

        is_inconclusive = confidence < 40.0

        return {
            "prediction": {
                "code": "unc" if is_inconclusive else pred_code,
                "diagnosis": "Uncertain / Inconclusive" if is_inconclusive else CLASS_INFO[pred_code]['name'],
                "risk_level": "Inconclusive" if is_inconclusive else CLASS_INFO[pred_code]['risk'],
                "confidence": round(confidence, 2),
                "is_inconclusive": is_inconclusive
            },
            "class_probabilities": breakdown,
            "heatmap_overlay": gradcam_overlay
        }
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e), "detail": "Prediction failed"})


# ----------------- Gemini Clinical Chatbot -----------------
class ChatRequest(BaseModel):
    message: str
    language: str = "en"

CLINICAL_SYSTEM_PROMPT = """
You are Healora Clinical AI, an empathetic, highly specialized tele-dermatology assistant tailored for South Asian / brown skin contexts.
Guidelines:
1. Provide accurate, evidence-based dermatological guidance (ABCDE criteria, sun defense, Fitzpatrick IV/V phototypes).
2. Answer naturally in the requested language (English or natural, professional Sinhala).
3. Be concise (2-4 sentences max per response) suitable for a compact clinical widget.
4. Strictly disclaim: Always remind the patient to consult a board-certified dermatologist for definitive diagnosis or biopsy. Never prescribe medication dosages directly.
"""

@app.post("/chat")
async def clinical_chat(req: ChatRequest):
    if ai_client is None:
        return {
            "reply": "Clinical Assistant service is offline. Please consult a board-certified dermatologist directly for urgent evaluations."
        }

    prompt = f"System: {CLINICAL_SYSTEM_PROMPT}\nUser Language: {req.language}\nUser: {req.message}"
    
    max_retries = 4
    last_error = ""

    for attempt in range(max_retries):
        try:
            # Run the synchronous generate_content in a thread to prevent blocking the async loop
            response = await asyncio.to_thread(
                ai_client.models.generate_content,
                model="gemini-3.6-flash",
                contents=prompt
            )
            return {"reply": response.text.strip()}
        except Exception as e:
            last_error = str(e)
            print(f"⚠️ Gemini chat attempt {attempt + 1} failed: {last_error}")
            
            # If it's a 503 high demand or quota issue, wait and retry
            if "503" in last_error or "UNAVAILABLE" in last_error or "high demand" in last_error.lower():
                if attempt < max_retries - 1:
                    await asyncio.sleep(1.5 * (2 ** attempt))  # Wait 1.5s, 3s, 6s...
                    continue
            
            # If it's another error, or we ran out of retries, break out of loop
            break

    # If we get here, all retries failed
    return {
        "reply": f"I apologize, but the AI is experiencing unusually high demand right now. Please try your question again in a minute. (Error: {last_error})"
    }