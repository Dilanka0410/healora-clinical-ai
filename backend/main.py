import io
import os
import cv2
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

# Model Path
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
    පින්තූරය සාමාන්‍ය ස්වභාවික/පරිසර පින්තූරයක් නොව 
    සමේ ලපයක් (Skin Lesion / Dermoscopy) දැයි පරීක්ෂා කරයි.
    """
    # 1. Broad Skin Tone Filter in HSV (Supports Fair, Olive, and Dark Skin)
    hsv = cv2.cvtColor(image_np, cv2.COLOR_RGB2HSV)
    lower_skin = np.array([0, 10, 50], dtype=np.uint8)
    upper_skin = np.array([35, 255, 255], dtype=np.uint8)
    mask = cv2.inRange(hsv, lower_skin, upper_skin)
    skin_ratio = np.sum(mask > 0) / (image_np.shape[0] * image_np.shape[1])

    # Threshold එක 15% දක්වා අඩු කර ඇත (Close-up හෝ Pale skin වලටද ගැළපෙන පරිදි)
    if skin_ratio < 0.15:
        return False

    # 2. Extreme Green/Blue Environment Check
    r_mean = np.mean(image_np[:, :, 0])
    g_mean = np.mean(image_np[:, :, 1])
    b_mean = np.mean(image_np[:, :, 2])

    # නිල් අහස හෝ කොළ පැහැති ගස්කොළන් පමණක් පෙරහන් වේ (සමේ රතු/කහ පැහැය වැඩි විය යුතුය)
    if b_mean > (r_mean * 1.25) or g_mean > (r_mean * 1.35):
        return False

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
                detail="Invalid image. The uploaded photo does not appear to be a clinical dermoscopy skin scan. Please upload a clear, focused skin lesion image."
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
            "class_probabilities": breakdown
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))