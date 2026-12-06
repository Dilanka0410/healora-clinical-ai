import os

# Minimize OpenMP / BLAS / TensorFlow / PyTorch thread pools BEFORE importing cv2, numpy, or ML frameworks
# (Default multi-core thread pools consume ~80-120MB extra RSS inside Render containers)
os.environ["OMP_NUM_THREADS"] = "1"
os.environ["OPENBLAS_NUM_THREADS"] = "1"
os.environ["MKL_NUM_THREADS"] = "1"
os.environ["NUMEXPR_NUM_THREADS"] = "1"
os.environ["TF_NUM_INTRAOP_THREADS"] = "1"
os.environ["TF_NUM_INTEROP_THREADS"] = "1"

import gc
import io
import json
import re
import sys
import uuid
import time
import secrets
import smtplib
import asyncio
import threading
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path
from typing import Optional, List

import cv2
cv2.setNumThreads(1)
import base64
import numpy as np
from PIL import Image
from pydantic import BaseModel
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, UploadFile, HTTPException
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI

try:
    from supabase_client import (
        supabase_connected,
        supabase_init_error,
        rest_get_rows,
        rest_upsert_rows,
        rest_patch_rows,
        rest_delete_rows,
    )
except ImportError:
    try:
        from backend.supabase_client import (
            supabase_connected,
            supabase_init_error,
            rest_get_rows,
            rest_upsert_rows,
            rest_patch_rows,
            rest_delete_rows,
        )
    except ImportError:
        supabase_connected = False
        supabase_init_error = "supabase_client import failed"
        rest_get_rows = None
        rest_upsert_rows = None
        rest_patch_rows = None
        rest_delete_rows = None

try:
    from gtts import gTTS
except ImportError:
    gTTS = None

try:
    import onnxruntime as ort
    ORT_AVAILABLE = True
except ImportError as e:
    ort = None
    ORT_AVAILABLE = False
    print(f"⚠️ onnxruntime not installed (diagnostic /predict disabled): {e}")

try:
    from google import genai
except ImportError:
    genai = None

# Load environment variables from backend/.env
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=True)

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
MODELS_DIR = os.path.join(os.path.dirname(__file__), "models")
MODEL_PATH = os.path.join(MODELS_DIR, "diagnostic_model.onnx")
HEAD_WEIGHTS_PATH = os.path.join(MODELS_DIR, "gradcam_head_weights.npz")
GATEKEEPER_MODEL_PATH = os.path.join(MODELS_DIR, "gatekeeper_model.onnx")
IMAGENET_CLASSES_PATH = os.path.join(MODELS_DIR, "imagenet_classes.json")
AUDIT_LOG_PATH = Path(__file__).resolve().parent / "audit_logs.jsonl"
_audit_log_lock = threading.Lock()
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

# ----------------- Model Initialization (Lazy / Sequential ONNX Runtime for 512MB RAM) -----------------
# Never hold both DenseNet-121 and MobileNetV2 ONNX sessions in global RAM simultaneously.
model = None
gatekeeper_model = None
_gradcam_head_weights = None
_imagenet_classes = None


def _create_ort_session(onnx_path: str):
    if not ORT_AVAILABLE or ort is None:
        return None
    opts = ort.SessionOptions()
    opts.intra_op_num_threads = 1
    opts.inter_op_num_threads = 1
    opts.enable_cpu_mem_arena = False
    opts.enable_mem_pattern = False
    return ort.InferenceSession(onnx_path, sess_options=opts, providers=["CPUExecutionProvider"])


def _load_imagenet_classes():
    global _imagenet_classes
    if _imagenet_classes is not None:
        return _imagenet_classes
    if os.path.exists(IMAGENET_CLASSES_PATH):
        with open(IMAGENET_CLASSES_PATH, "r", encoding="utf-8") as f:
            _imagenet_classes = json.load(f)
        return _imagenet_classes
    return None


def _load_gradcam_head_weights():
    global _gradcam_head_weights
    if _gradcam_head_weights is not None:
        return _gradcam_head_weights
    if os.path.exists(HEAD_WEIGHTS_PATH):
        with np.load(HEAD_WEIGHTS_PATH) as data:
            _gradcam_head_weights = {k: data[k] for k in data.files}
        return _gradcam_head_weights
    return None


def _load_diagnostic_model():
    global model
    if model is not None:
        return model
    if not ORT_AVAILABLE:
        return None
    try:
        if not os.path.exists(MODEL_PATH):
            print(f"⚠️ Diagnostic ONNX model not found at {MODEL_PATH}. Run convert_to_onnx.py first.")
            return None

        print(f"⏳ Loading Multimodal DenseNet ONNX model lazily from: {MODEL_PATH}")
        model = _create_ort_session(MODEL_PATH)
        _load_gradcam_head_weights()
        print("✅ Diagnostic ONNX model loaded successfully.")
        return model
    except Exception as e:
        model = None
        print(f"⚠️ Diagnostic ONNX load error: {e}")
        return None


def _unload_diagnostic_model() -> None:
    global model
    if model is not None:
        model = None
        gc.collect()


def _load_gatekeeper_model():
    if not ORT_AVAILABLE or not os.path.exists(GATEKEEPER_MODEL_PATH):
        return None
    try:
        print("⏳ Initializing MobileNetV2 Gatekeeper ONNX on demand...")
        gk = _create_ort_session(GATEKEEPER_MODEL_PATH)
        print("✅ Gatekeeper ONNX loaded for OOD check.")
        return gk
    except Exception as e:
        print(f"⚠️ Gatekeeper ONNX load error: {e}")
        return None

# 3. OpenAI Clinical Chatbot Client Setup (Primary) + Optional Gemini Fallback
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "").strip()
try:
    openai_client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None
    if openai_client:
        print("✅ OpenAI Clinical Assistant client configured (gpt-4o-mini).")
    else:
        print("⚠️ OPENAI_API_KEY not found in backend/.env.")
except Exception as e:
    openai_client = None
    print(f"⚠️ OpenAI client warning: {e}")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
try:
    gemini_client = genai.Client(api_key=GEMINI_API_KEY) if (genai is not None and GEMINI_API_KEY) else None
    if gemini_client:
        print("✅ Gemini fallback client configured (gemini-2.5-flash).")
except Exception as e:
    gemini_client = None
    print(f"⚠️ Gemini fallback client warning: {e}")


# ----------------- Helper Functions & Guardrails -----------------
OOD_REJECTION_DETAIL = (
    "Rejected: Image does not appear to be a valid close-up human skin lesion "
    "(detected non-skin or botanical/background artefacts)."
)
GATEKEEPER_OOD_CONFIDENCE_THRESHOLD = 0.50
SKIN_CHROMATICITY_MIN_RATIO = 0.15
GREEN_FOLIAGE_MAX_RATIO = 0.15

# Texture-ambiguous animal/parasite classes that can resemble dermoscopic lesion patterns
AMBIGUOUS_DERM_TEXTURE_CLASSES = {
    "tick",
    "nematode",
    "flatworm",
    "brain_coral",
    "sea_anemone",
    "jellyfish",
}

NON_MEDICAL_OBJECT_PLANT_BLOCKLIST = {
    # Documents, screens & electronics
    "web_site", "book_jacket", "comic_book", "crossword_puzzle",
    "menu", "envelope", "monitor", "screen", "laptop",
    "desktop_computer", "cellular_telephone", "keyboard", "computer_keyboard",
    "television", "ipod", "mouse", "printer", "notebook", "binder", "library",
    # Vehicles & street signs
    "car_wheel", "sports_car", "street_sign", "scoreboard", "traffic_light",
    "bicycle-built-for-two", "mountain_bike", "motor_scooter", "minivan",
    "pickup", "school_bus", "cab", "limousine", "convertible", "jeep",
    "airliner", "warplane", "container_ship", "speedboat",
    "steam_locomotive", "bullet_train",
    # Botanical, foliage, flowers, fruits, vegetables & fungi
    "daisy", "rapeseed", "yellow_lady's_slipper", "corn", "acorn", "hip",
    "buckeye", "hay", "greenhouse", "pot", "vase", "lawn_mower",
    "mushroom", "agaric", "bolete", "coral_fungus", "earthstar",
    "gyromitra", "stinkhorn", "hen-of-the-woods",
    "granny_smith", "strawberry", "orange", "lemon", "fig", "pineapple",
    "banana", "jackfruit", "custard_apple", "pomegranate",
    "head_cabbage", "broccoli", "cauliflower", "zucchini",
    "spaghetti_squash", "acorn_squash", "butternut_squash", "cucumber",
    "artichoke", "bell_pepper", "cardoon",
    # Everyday household objects, furniture, buildings, food & sports items
    "desk", "dining_table", "park_bench", "sofa", "studio_couch", "wardrobe",
    "bookcase", "refrigerator", "microwave", "toaster", "espresso_maker",
    "coffee_mug", "teapot", "water_bottle", "wine_bottle", "pop_bottle",
    "beer_bottle", "beer_glass", "cup", "plate", "pizza", "cheeseburger",
    "hotdog", "french_loaf", "bagel", "pretzel", "ice_cream", "burrito",
    "potpie", "church", "mosque", "castle", "palace", "monastery", "barn",
    "suspension_bridge", "fountain", "acoustic_guitar", "electric_guitar",
    "grand_piano", "violin", "drum", "running_shoe", "sandal", "cowboy_boot",
    "cowboy_hat", "sombrero", "backpack", "purse", "umbrella",
    "sunglasses", "sunglass", "digital_clock", "wall_clock", "analog_clock",
    "digital_watch", "soccer_ball", "basketball", "tennis_ball", "baseball",
    "rugby_ball", "volleyball", "golf_ball",
}
_ood_blocklist_cache: Optional[set[str]] = None


def _get_ood_blocklist() -> set[str]:
    """Return explicit non-medical object, plant, and animal ImageNet classes."""
    global _ood_blocklist_cache
    if _ood_blocklist_cache is not None:
        return _ood_blocklist_cache

    blocklist = set(NON_MEDICAL_OBJECT_PLANT_BLOCKLIST)
    classes = _load_imagenet_classes()
    if classes:
        # ImageNet-1000 indices 0..397 are animals (fish, birds, reptiles, insects, mammals)
        for label in classes[:398]:
            norm = str(label).strip().lower()
            if norm and norm not in AMBIGUOUS_DERM_TEXTURE_CLASSES:
                blocklist.add(norm)

    _ood_blocklist_cache = blocklist
    return _ood_blocklist_cache


def compute_green_foliage_ratio(original_bgr_img: np.ndarray) -> float:
    """Detect green botanical/foliage regions in HSV color space."""
    hsv = cv2.cvtColor(original_bgr_img, cv2.COLOR_BGR2HSV)
    green_mask = cv2.inRange(hsv, (35, 40, 40), (85, 255, 255))
    return float(np.sum(green_mask > 0)) / float(original_bgr_img.shape[0] * original_bgr_img.shape[1])


def validate_skin_stage0_foliage(img_rgb: np.ndarray) -> float:
    """Stage 0: Reject foliage/plant images when green HSV pixel ratio exceeds 15%."""
    original_bgr_img = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2BGR)
    green_ratio = compute_green_foliage_ratio(original_bgr_img)
    if green_ratio > GREEN_FOLIAGE_MAX_RATIO:
        raise HTTPException(status_code=400, detail=OOD_REJECTION_DETAIL)
    return green_ratio


def compute_skin_ratio(img_rgb: np.ndarray) -> float:
    """Compute fraction of pixels matching broad Fitzpatrick I-VI skin or pigmented lesion tones."""
    ycrcb = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2YCrCb)
    mask_ycrcb = cv2.inRange(
        ycrcb,
        np.array([21, 125, 70], dtype=np.uint8),
        np.array([255, 190, 140], dtype=np.uint8),
    )

    hsv = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2HSV)
    mask_hsv_low = cv2.inRange(
        hsv,
        np.array([0, 15, 21], dtype=np.uint8),
        np.array([30, 240, 255], dtype=np.uint8),
    )
    mask_hsv_high = cv2.inRange(
        hsv,
        np.array([160, 15, 21], dtype=np.uint8),
        np.array([179, 240, 255], dtype=np.uint8),
    )
    mask_hsv = cv2.bitwise_or(mask_hsv_low, mask_hsv_high)

    # Combined broad human skin + pigmented lesion mask
    skin_mask = cv2.bitwise_and(mask_ycrcb, mask_hsv)
    return float(np.count_nonzero(skin_mask)) / float(skin_mask.size)


def validate_skin_stage1_chromaticity(img_rgb: np.ndarray) -> float:
    """Stage 1: Broad Fitzpatrick I-VI + pigmented lesion chromaticity check (>= 15%)."""
    skin_ratio = compute_skin_ratio(img_rgb)
    if skin_ratio < SKIN_CHROMATICITY_MIN_RATIO:
        raise HTTPException(status_code=400, detail=OOD_REJECTION_DETAIL)
    return skin_ratio


def validate_skin_stage2_document_edges(img_rgb: np.ndarray) -> None:
    """Stage 2: Precise document/screenshot check (>60% pure white/black AND Canny edge density > 0.18)."""
    gray = cv2.cvtColor(img_rgb, cv2.COLOR_RGB2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    edge_density = float(np.count_nonzero(edges)) / float(edges.size)
    extreme_bg_ratio = float(np.mean((gray > 245) | (gray < 10)))

    if extreme_bg_ratio > 0.60 and edge_density > 0.18:
        raise HTTPException(
            status_code=400,
            detail="Invalid Image: Document, text, or screen capture detected. Healora PRO only accepts clinical or dermoscopic photographs of human skin.",
        )


def _preprocess_mobilenet_v2(img_batch: np.ndarray) -> np.ndarray:
    """Equivalent to keras.applications.mobilenet_v2.preprocess_input without TensorFlow."""
    return (img_batch.astype(np.float32) / 127.5) - 1.0


def _decode_top1_imagenet(preds: np.ndarray) -> tuple[str, float]:
    classes = _load_imagenet_classes()
    top_idx = int(np.argmax(preds[0]))
    confidence = float(preds[0][top_idx])
    if classes and 0 <= top_idx < len(classes):
        return str(classes[top_idx]).lower(), confidence
    return f"class_{top_idx}", confidence


def validate_skin_stage3_semantic_ood(img_rgb: np.ndarray) -> None:
    """Stage 3: MobileNetV2 ONNX strict OOD guardrail (loaded on demand and freed before DenseNet)."""
    if not ORT_AVAILABLE or not os.path.exists(GATEKEEPER_MODEL_PATH):
        return

    # Ensure DenseNet is not sitting in RAM while MobileNetV2 loads on Render 512MB container
    _unload_diagnostic_model()

    local_gatekeeper = None
    img_resized = None
    x = None
    preds = None
    label = ""
    confidence = 0.0
    try:
        local_gatekeeper = _load_gatekeeper_model()
        if local_gatekeeper is None:
            return

        img_resized = cv2.resize(img_rgb, (224, 224))
        x = _preprocess_mobilenet_v2(np.expand_dims(img_resized, axis=0))
        inp_name = local_gatekeeper.get_inputs()[0].name
        preds = local_gatekeeper.run(None, {inp_name: x})[0]
        label, confidence = _decode_top1_imagenet(preds)
    except Exception as exc:
        print(f"⚠️ Gatekeeper OOD check skipped: {exc}")
        return
    finally:
        del local_gatekeeper, img_resized, x, preds
        gc.collect()

    # Reject only when top-1 prediction explicitly matches a non-medical object/plant/animal with > 0.50 confidence
    ood_blocklist = _get_ood_blocklist()
    if label in ood_blocklist and confidence > GATEKEEPER_OOD_CONFIDENCE_THRESHOLD:
        raise HTTPException(status_code=400, detail=OOD_REJECTION_DETAIL)


def validate_clinical_image_quality(img_np: np.ndarray) -> None:
    """Reject blurry or overexposed/glare-heavy dermoscopy uploads before inference."""
    gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)

    # 1. Sharpness check via variance of Laplacian
    laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    if laplacian_var < 60.0:
        raise HTTPException(
            status_code=400,
            detail="Image is too blurry for accurate dermatological analysis. Please retake a clear, well-focused photo.",
        )

    # 2. Overexposure / flash glare check (>25% pixels with brightness > 245)
    overexposed_ratio = float(np.mean(gray > 245))
    if overexposed_ratio > 0.25:
        raise HTTPException(
            status_code=400,
            detail="Excessive lighting/glare detected. Please capture the photo in soft, even lighting without direct flash.",
        )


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
    if not ORT_AVAILABLE or not os.path.exists(GATEKEEPER_MODEL_PATH):
        return False, ""

    gk_sess = _load_gatekeeper_model()
    if gk_sess is None:
        return False, ""

    try:
        img_rgb = cv2.cvtColor(img_np, cv2.COLOR_BGR2RGB)
        img_resized = cv2.resize(img_rgb, (224, 224))
        x = _preprocess_mobilenet_v2(np.expand_dims(img_resized, axis=0))
        inp_name = gk_sess.get_inputs()[0].name
        preds = gk_sess.run(None, {inp_name: x})[0]
        raw_label, confidence = _decode_top1_imagenet(preds)
        label = raw_label.replace('_', ' ')
        if confidence >= 0.20:
            return True, f"{label} ({round(confidence * 100, 1)}%)"
        return False, ""
    finally:
        del gk_sess
        gc.collect()


def preprocess_smartphone_lesion(image_np: np.ndarray) -> np.ndarray:
    """
    Two-stage smartphone macro-to-dermoscopy preprocessing:
    1. Smart Lesion ROI Focus: gentle central 72% crop when wide background skin is detected.
    2. Illumination & Contrast Normalization: mild LAB-space CLAHE (clipLimit=1.8, tileGridSize=(8,8)).
    """
    h, w = image_np.shape[:2]
    roi = image_np

    if h >= 160 and w >= 160:
        crop_h = max(112, int(round(h * 0.72)))
        crop_w = max(112, int(round(w * 0.72)))
        y0 = (h - crop_h) // 2
        x0 = (w - crop_w) // 2
        center_region = image_np[y0 : y0 + crop_h, x0 : x0 + crop_w]

        lab_full = cv2.cvtColor(image_np, cv2.COLOR_RGB2LAB).astype(np.float32)
        l_full = lab_full[:, :, 0]
        border_mask = np.ones((h, w), dtype=bool)
        border_mask[y0 : y0 + crop_h, x0 : x0 + crop_w] = False
        border_pixels = l_full[border_mask]
        center_pixels = l_full[y0 : y0 + crop_h, x0 : x0 + crop_w]

        center_std = float(np.std(center_pixels))
        border_std = float(np.std(border_pixels)) if border_pixels.size > 0 else center_std
        aspect = max(w / max(h, 1), h / max(w, 1))
        if aspect > 1.22 or border_std <= center_std * 1.15:
            roi = center_region

    lab = cv2.cvtColor(roi, cv2.COLOR_RGB2LAB)
    l_chan, a_chan, b_chan = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=1.8, tileGridSize=(8, 8))
    l_norm = clahe.apply(l_chan)
    lab_norm = cv2.merge((l_norm, a_chan, b_chan))
    return cv2.cvtColor(lab_norm, cv2.COLOR_LAB2RGB)


CLASS_PRIOR_WEIGHTS = {
    'nv': 0.60,
    'mel': 1.25,
    'bcc': 1.50,
    'akiec': 1.45,
    'bkl': 1.0,
    'df': 1.0,
    'vasc': 1.0,
}
MALIGNANT_CODES = ('mel', 'bcc', 'akiec')
MALIGNANT_TOP_CLASS_PROTECT_THRESHOLD = 0.25
COMBINED_MALIGNANCY_PROTECT_THRESHOLD = 0.35
MALIGNANCY_OVERRIDE_THRESHOLD = 0.35
HIGH_CONFIDENCE_THRESHOLD = 0.65
PRIMARY_CLASSIFICATION_THRESHOLD = 0.40
STRICT_UNRECOGNIZED_THRESHOLD = 0.30
GENERAL_DERMATITIS_RISK_LEVEL = "INCONCLUSIVE / GENERAL DERMATITIS"
GENERAL_DERMATITIS_DIAGNOSIS = "Unrecognized Skin Condition (Possible Inflammatory Rash / Dermatitis)"
GENERAL_DERMATITIS_MESSAGE = (
    "Unrecognized Skin Condition (Possible Inflammatory Rash / Dermatitis): "
    "This presentation falls outside the 7-class pigmented lesion model scope. "
    "No high-risk malignancy signature confirmed; recommend routine General OPD evaluation."
)
MODERATE_CONFIDENCE_NOTE = "Moderate Confidence — Recommend Dermoscopic Confirmation"


def calibrate_class_prior_probabilities(probs: np.ndarray) -> np.ndarray:
    """
    Apply balanced post-hoc class-prior rebalancing to counteract HAM10000 67% `nv` imbalance:
      - Down-weight `nv` by 0.60 (prevents false alarms on benign moles)
      - Up-weight `mel` (1.25), `bcc` (1.50), and `akiec` (1.45)
      - Keep `bkl`, `df`, `vasc` at 1.00
      - Re-normalize so all 7 probabilities sum to 1.0 (100%)
    """
    raw = np.clip(probs.astype(np.float64), 0.0, 1.0)
    weights = np.array([CLASS_PRIOR_WEIGHTS.get(c, 1.0) for c in CLASSES], dtype=np.float64)
    reweighted = raw * weights
    total = float(np.sum(reweighted))
    if total <= 0.0:
        return (raw / max(float(np.sum(raw)), 1e-12)).astype(np.float32)
    return (reweighted / total).astype(np.float32)


def calibrate_softmax_temperature(probs: np.ndarray, temperature: float = 0.65) -> np.ndarray:
    """Apply temperature scaling (T=0.65) to softmax probabilities via log-odds recovery."""
    safe_probs = np.clip(probs.astype(np.float64), 1e-7, 1.0)
    scaled_logits = np.log(safe_probs) / max(float(temperature), 1e-3)
    scaled_logits -= np.max(scaled_logits)
    exp_logits = np.exp(scaled_logits)
    return (exp_logits / np.sum(exp_logits)).astype(np.float32)


def apply_dull_razor(image_np: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(image_np, cv2.COLOR_RGB2GRAY)
    kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (17, 17))
    blackhat = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, kernel)
    _, thresh = cv2.threshold(blackhat, 10, 255, cv2.THRESH_BINARY)
    return cv2.inpaint(image_np, thresh, inpaintRadius=3, flags=cv2.INPAINT_TELEA)


LOCALIZATION_ALIASES = {
    "arm": "upper extremity",
    "arms": "upper extremity",
    "leg": "lower extremity",
    "legs": "lower extremity",
    "torso": "trunk",
    "none": "unknown",
    "null": "unknown",
    "undefined": "unknown",
    "unselected": "unknown",
    "": "unknown",
}


def _safe_parse_age(age: Optional[object], default: float = 45.0) -> float:
    """Parse optional patient age safely, clamping to [0, 120] and defaulting on empty/invalid inputs."""
    if age is None:
        return default
    raw = str(age).strip()
    if not raw or raw.lower() in ("none", "null", "undefined", "nan"):
        return default
    try:
        parsed = float(raw)
    except (TypeError, ValueError):
        return default
    if not np.isfinite(parsed):
        return default
    return float(np.clip(parsed, 0.0, 120.0))


def vectorize_metadata(
    age: Optional[object] = 45.0,
    sex: Optional[str] = "unknown",
    localization: Optional[str] = "unknown",
) -> np.ndarray:
    meta = np.zeros((1, 19), dtype=np.float32)
    meta[0, 0] = _safe_parse_age(age) / 100.0

    s = str(sex or "unknown").strip().lower()
    if s == "female":
        meta[0, 1] = 1.0
    elif s == "male":
        meta[0, 2] = 1.0

    loc_key = str(localization or "unknown").strip().lower()
    loc_key = LOCALIZATION_ALIASES.get(loc_key, loc_key)
    idx = LOC_TO_IDX.get(loc_key, LOC_TO_IDX["unknown"])
    meta[0, 3 + idx] = 1.0
    return meta


def _run_diagnostic_with_feature_hooks(diag_model, input_tensor, meta_vec):
    """Run single forward inference via ONNX Runtime, returning (preds, conv_features, meta_features)."""
    input_names = [inp.name for inp in diag_model.get_inputs()]
    feed = {}
    for name in input_names:
        if "image" in name.lower():
            feed[name] = input_tensor.astype(np.float32, copy=False)
        else:
            feed[name] = meta_vec.astype(np.float32, copy=False)

    outputs = diag_model.run(None, feed)
    preds = outputs[0]
    conv_features = outputs[1] if len(outputs) > 1 else None
    meta_features = outputs[2] if len(outputs) > 2 else None
    return preds, conv_features, meta_features


def generate_multimodal_gradcam(diag_model, conv_features, meta_features, pred_index, raw_clean_img):
    """Lightweight TensorFlow-free NumPy Grad-CAM computed strictly across the classifier head."""
    head_weights = _load_gradcam_head_weights()
    if head_weights is None or conv_features is None or meta_features is None or raw_clean_img is None:
        return None

    heatmap = None
    heatmap_resized = None
    heatmap_color = None
    orig_resized = None
    overlay = None
    buffer = None
    try:
        conv_np = conv_features.astype(np.float32, copy=False)
        meta_np = meta_features.astype(np.float32, copy=False)

        gap = np.mean(conv_np, axis=(1, 2))
        inv_std = 1.0 / np.sqrt(head_weights["bn_var"] + float(head_weights["bn_eps"]))
        bn_out = (gap - head_weights["bn_mean"]) * inv_std * head_weights["bn_gamma"] + head_weights["bn_beta"]

        z_dense = bn_out @ head_weights["dense_W"] + head_weights["dense_b"]
        h_dense = np.maximum(z_dense, 0.0)

        merged = np.concatenate([h_dense, meta_np], axis=-1)
        z_dense3 = merged @ head_weights["dense3_W"] + head_weights["dense3_b"]
        h_dense3 = np.maximum(z_dense3, 0.0)

        logits = h_dense3 @ head_weights["pred_W"] + head_weights["pred_b"]
        shifted = logits - np.max(logits, axis=-1, keepdims=True)
        exp_logits = np.exp(shifted)
        probs = exp_logits / np.sum(exp_logits, axis=-1, keepdims=True)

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

        spatial_elements = float(conv_np.shape[1] * conv_np.shape[2])
        pooled_grads = d_gap[0] / spatial_elements

        heatmap = np.tensordot(conv_np[0], pooled_grads, axes=([2], [0]))
        heatmap = np.maximum(heatmap, 0.0)
        max_val = float(np.max(heatmap))
        if max_val > 0.0:
            heatmap = heatmap / (max_val + 1e-10)

        heatmap_resized = cv2.resize(heatmap.astype(np.float32), (224, 224))
        heatmap_color = np.uint8(255 * heatmap_resized)
        heatmap_color = cv2.applyColorMap(heatmap_color, cv2.COLORMAP_JET)
        heatmap_color = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)

        orig_resized = cv2.resize(raw_clean_img, (224, 224))
        overlay = cv2.addWeighted(orig_resized, 0.65, heatmap_color, 0.35, 0)

        _, buffer = cv2.imencode(
            '.jpg',
            cv2.cvtColor(overlay, cv2.COLOR_RGB2BGR),
            [int(cv2.IMWRITE_JPEG_QUALITY), 82],
        )
        base64_str = base64.b64encode(buffer).decode('utf-8')
        return f"data:image/jpeg;base64,{base64_str}"
    except Exception as e:
        print(f"⚠️ Grad-CAM failed: {e}")
        return None
    finally:
        del heatmap, heatmap_resized, heatmap_color, orig_resized, overlay, buffer


# ----------------- API Endpoints -----------------
@app.get("/")
def root_health_check():
    return {
        "status": "online",
        "supabase_connected": bool(supabase_connected),
        "diagnostic_model_loaded": model is not None,
        "diagnostic_model_available": bool(ORT_AVAILABLE and os.path.exists(MODEL_PATH)),
        "gatekeeper_loaded": False,
        "onnx_runtime_active": bool(ORT_AVAILABLE),
        "lazy_model_loading": True,
        "openai_active": openai_client is not None,
        "gemini_fallback_active": gemini_client is not None,
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "supabase_connected": bool(supabase_connected),
    }


@app.options("/predict")
async def predict_options():
    return {"status": "ok"}

def evaluate_clinical_triage(
    visual_risk: str,
    is_uncertain: bool,
    is_evolving: bool,
    is_bleeding: bool,
    is_itchy: bool,
    duration: str,
    *,
    predicted_class: str = "",
    combined_malignancy: float = 0.0,
) -> tuple[str, list[str], bool]:
    """Escalate triage tier and build clinical_red_flags based on ABCDE symptom intake and malignant probability."""
    red_flags: list[str] = []
    dur = (duration or "").strip()
    prolonged_duration = "more than 6" in dur.lower()

    malignant_alert = (predicted_class in MALIGNANT_CODES) or (
        combined_malignancy >= MALIGNANCY_OVERRIDE_THRESHOLD
    )
    if malignant_alert:
        red_flags.append(
            f"High Risk / Malignant Alert: Post-hoc calibrated probability indicates elevated malignant/pre-cancerous risk "
            f"(mel + bcc + akiec = {round(combined_malignancy * 100.0, 2)}%; primary class: {predicted_class}). "
            f"Prompt dermatologist dermoscopy and biopsy evaluation recommended."
        )

    if is_bleeding:
        red_flags.append(
            "Active bleeding, oozing, or crusting reported — warrants urgent dermatoscopic evaluation even if visual features appear benign."
        )
    if is_evolving and prolonged_duration:
        red_flags.append(
            "Rapid change in size, shape, or color reported over a prolonged duration (More than 6 months) — positive ABCDE 'E' evolution criterion."
        )
    elif is_evolving:
        red_flags.append(
            f"Recent change in lesion size, shape, or color reported (Duration: {dur or 'Unspecified'}) — monitor closely under ABCDE 'E' criteria."
        )
    if is_itchy:
        red_flags.append(
            "Persistent itching or pain reported — clinical symptom correlation advised during specialist review."
        )

    is_benign_top = (predicted_class not in MALIGNANT_CODES) and (
        combined_malignancy < MALIGNANCY_OVERRIDE_THRESHOLD
    )
    should_escalate = malignant_alert

    if malignant_alert:
        final_risk = "High Risk / Malignant Alert"
    elif is_benign_top:
        final_risk = "Low Risk / Benign"
    elif is_uncertain:
        final_risk = "Inconclusive — Specialist Review Recommended"
    else:
        final_risk = visual_risk

    return final_risk, red_flags, should_escalate


def _parse_uuid(value: Optional[str]) -> Optional[str]:
    raw = (value or "").strip()
    if not raw:
        return None
    try:
        return str(uuid.UUID(raw))
    except ValueError:
        return None


def _normalize_user_id(value: Optional[str]) -> Optional[str]:
    """Return canonical UUID string if valid, otherwise preserve non-empty text user_id (e.g. demo/email)."""
    raw = (value or "").strip()
    if not raw:
        return None
    parsed = _parse_uuid(raw)
    return parsed if parsed else raw


def _split_contact(
    contact: Optional[str],
    email: Optional[str] = None,
    phone: Optional[str] = None,
) -> tuple[Optional[str], Optional[str]]:
    clean_email = (email or "").strip().lower() or None
    clean_phone = (phone or "").strip() or None
    raw = (contact or "").strip()
    if raw:
        if "@" in raw and not clean_email:
            clean_email = raw.lower()
        elif "@" not in raw and not clean_phone:
            clean_phone = raw
    return clean_email, clean_phone


def _upsert_supabase_profile(
    *,
    full_name: Optional[str] = None,
    email: Optional[str] = None,
    phone: Optional[str] = None,
    district: Optional[str] = None,
    role: Optional[str] = None,
    preferred_lang: Optional[str] = "en",
    is_verified: bool = True,
) -> tuple[Optional[dict], Optional[str]]:
    if not supabase_connected or rest_get_rows is None or rest_upsert_rows is None:
        return None, supabase_init_error or "Supabase REST client is not initialized"

    clean_email = (email or "").strip().lower() or None
    clean_phone = (phone or "").strip() or None
    if not clean_email and not clean_phone:
        return None, "Either email or phone is required"

    clean_lang = (preferred_lang or "en").strip().lower()
    if clean_lang not in ("en", "si", "ta"):
        clean_lang = "en"

    try:
        existing = None
        if clean_email:
            rows, err = rest_get_rows(
                "profiles",
                {"select": "*", "email": f"eq.{clean_email}", "limit": "1"},
            )
            if err:
                print(f"❌ Supabase profile lookup (email) failed: {err}")
                return None, err
            if rows:
                existing = rows[0]

        if existing is None and clean_phone:
            rows, err = rest_get_rows(
                "profiles",
                {"select": "*", "phone": f"eq.{clean_phone}", "limit": "1"},
            )
            if err:
                print(f"❌ Supabase profile lookup (phone) failed: {err}")
                return None, err
            if rows:
                existing = rows[0]

        inferred_name = (
            (full_name or "").strip()
            or (clean_email.split("@")[0].replace(".", " ").replace("_", " ").title() if clean_email else clean_phone)
        )

        if existing:
            # Only exact columns: full_name, email, phone, district, role, preferred_lang, is_verified
            update_payload = {
                "preferred_lang": clean_lang,
                "is_verified": bool(is_verified),
            }
            if (full_name or "").strip():
                update_payload["full_name"] = full_name.strip()
            if clean_email:
                update_payload["email"] = clean_email
            if clean_phone:
                update_payload["phone"] = clean_phone
            if (district or "").strip():
                update_payload["district"] = district.strip().lower()
            if (role or "").strip():
                update_payload["role"] = role.strip()

            updated_rows, err = rest_patch_rows(
                "profiles",
                {"id": f"eq.{existing['id']}"},
                update_payload,
            )
            if err:
                print(f"❌ Supabase profile update failed (id={existing['id']}): {err}")
                return None, err
            saved = updated_rows[0] if updated_rows else {**existing, **update_payload}
            return saved, None

        # Only exact columns: id, full_name, email, phone, district, role, preferred_lang, is_verified
        profile_uuid = str(uuid.uuid4())
        insert_payload = {
            "id": profile_uuid,
            "full_name": inferred_name,
            "email": clean_email,
            "phone": clean_phone,
            "district": (district or "colombo").strip().lower(),
            "role": (role or "Patient").strip(),
            "preferred_lang": clean_lang,
            "is_verified": bool(is_verified),
        }
        upserted_rows, err = rest_upsert_rows("profiles", insert_payload, on_conflict="id")
        if err:
            print(f"❌ Supabase profile insert failed: {err}")
            return None, err
        saved = upserted_rows[0] if upserted_rows else insert_payload
        return saved, None
    except Exception as exc:
        print(f"⚠️ Supabase profile upsert error: {exc}")
        return None, str(exc)


def _build_compact_thumbnail_data_url(
    img_np: Optional[np.ndarray],
    max_dim: int = 160,
    quality: int = 70,
) -> Optional[str]:
    """Create a lightweight JPEG base64 thumbnail (~5 KB) without touching Supabase Storage."""
    if img_np is None or img_np.size == 0:
        return None
    thumb = None
    buf = None
    try:
        h, w = img_np.shape[:2]
        scale = min(1.0, float(max_dim) / float(max(h, w, 1)))
        new_w = max(1, int(round(w * scale)))
        new_h = max(1, int(round(h * scale)))
        thumb = cv2.resize(img_np, (new_w, new_h), interpolation=cv2.INTER_AREA)
        ok, buf = cv2.imencode(
            ".jpg",
            cv2.cvtColor(thumb, cv2.COLOR_RGB2BGR),
            [int(cv2.IMWRITE_JPEG_QUALITY), int(quality)],
        )
        if not ok or buf is None:
            return None
        b64 = base64.b64encode(buf).decode("utf-8")
        return f"data:image/jpeg;base64,{b64}"
    except Exception:
        return None
    finally:
        del thumb, buf


def _persist_scan_to_supabase(
    *,
    user_id: Optional[str],
    scan_code: str,
    original_thumb_data_url: Optional[str],
    gradcam_data_url: Optional[str],
    localization: str,
    duration: str,
    age: float,
    sex: str,
    is_evolving: bool,
    is_bleeding: bool,
    is_itchy: bool,
    top_condition: str,
    pred_code: str,
    confidence: float,
    risk_level: str,
    clinical_red_flags: list,
    class_probabilities: list,
) -> tuple[Optional[str], Optional[str], Optional[str], bool, Optional[str]]:
    if not supabase_connected or rest_upsert_rows is None:
        return None, original_thumb_data_url, gradcam_data_url, False, (supabase_init_error or "Supabase REST client is not initialized")

    clean_user_id = _normalize_user_id(user_id)
    orig_url = original_thumb_data_url
    gradcam_url = gradcam_data_url

    conf_float = float(round(float(confidence), 2))
    summary_text = (
        f"{top_condition} [{pred_code}] ({conf_float}%) — {risk_level}. "
        f"Site: {localization}, Duration: {duration}."
    )

    clean_probs = [
        {
            "code": str(item.get("code", "")),
            "label": str(item.get("label", "")),
            "risk": str(item.get("risk", "")),
            "probability": float(item.get("probability", 0.0)),
        }
        for item in (class_probabilities or [])[:5]
    ]

    scan_uuid = str(uuid.uuid4())
    # Supports backend columns (plus user_id as UUID or text string)
    row_payload = {
        "id": scan_uuid,
        "user_id": clean_user_id,
        "scan_code": str(scan_code),
        "anatomical_site": str(localization or "unknown"),
        "duration": str(duration or "Less than 1 month"),
        "symptoms": {
            "age": float(age),
            "sex": str(sex or "unknown"),
            "isEvolving": bool(is_evolving),
            "isBleeding": bool(is_bleeding),
            "isItchy": bool(is_itchy),
            "code": str(pred_code),
            "class_probabilities": clean_probs,
        },
        "original_image_url": orig_url,
        "gradcam_image_url": gradcam_url,
        "top_condition": str(top_condition),
        "confidence_score": conf_float,
        "risk_tier": str(risk_level),
        "abcde_flags": [str(f) for f in (clinical_red_flags or [])],
        "clinical_summary": summary_text,
    }

    try:
        inserted_rows, err = rest_upsert_rows("scans", row_payload, on_conflict="id")
        if err and "22p02" in err.lower() and clean_user_id and _parse_uuid(clean_user_id) is None:
            # Table user_id is still typed as UUID in DB; retry with None while logging the type mismatch
            print(f"⚠️ Supabase scans.user_id is UUID type and rejected text user_id='{clean_user_id}'. Alter scans.user_id to TEXT to store demo/email IDs.")
            row_payload["user_id"] = None
            inserted_rows, err = rest_upsert_rows("scans", row_payload, on_conflict="id")
        if err and "json" in err.lower():
            # Handle if clinical_summary column is JSONB instead of TEXT
            row_payload["clinical_summary"] = {
                "text": summary_text,
                "code": str(pred_code),
                "class_probabilities": clean_probs,
            }
            inserted_rows, err = rest_upsert_rows("scans", row_payload, on_conflict="id")

        if err:
            print(f"⚠️ Supabase scan insert error: {err}")
            return None, orig_url, gradcam_url, False, err

        inserted = inserted_rows[0] if inserted_rows else None
        return (inserted.get("id") if inserted else scan_uuid), orig_url, gradcam_url, True, None
    except Exception as exc:
        print(f"⚠️ Supabase scan insert error: {exc}")
        return None, orig_url, gradcam_url, False, str(exc)


save_scan_record = _persist_scan_to_supabase


def _get_process_rss_mb() -> Optional[float]:
    """Read current process RSS in MB on Linux (/proc/self/status) without extra dependencies."""
    try:
        with open("/proc/self/status", "r", encoding="utf-8") as proc_file:
            for line in proc_file:
                if line.startswith("VmRSS:"):
                    parts = line.split()
                    if len(parts) >= 2:
                        return float(parts[1]) / 1024.0
    except Exception:
        pass
    try:
        import resource
        usage_kb = float(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss)
        return usage_kb / 1024.0 if usage_kb > 0 else None
    except Exception:
        return None


def _build_clinical_guidance_summary(
    *,
    top_diagnosis: str,
    top_code: str,
    confidence: float,
    risk_level: str,
    localization: str,
    duration: str,
    is_uncertain: bool,
    symptom_escalated: bool,
) -> str:
    """Build a concise, zero-PII clinical guidance summary for structured audit logging."""
    risk_lower = (risk_level or "").lower()
    if "general dermatitis" in risk_lower or "inconclusive" in risk_lower:
        guidance = (
            "Presentation falls outside the 7-class pigmented lesion model scope "
            "(possible inflammatory rash / dermatitis). No high-risk malignancy signature "
            "confirmed; recommend routine General OPD evaluation."
        )
    elif "critical" in risk_lower or "high" in risk_lower or symptom_escalated:
        guidance = (
            "Urgent specialist dermatologist dermoscopy and histopathological biopsy evaluation "
            "recommended within 7-14 days; avoid lesion manipulation or unshielded UV exposure."
        )
    elif "moderate" in risk_lower:
        guidance = (
            "Elective dermatologist dermoscopy within 30-45 days advised alongside daily SPF 50+ "
            "photoprotection and trauma prevention."
        )
    elif is_uncertain:
        guidance = (
            "Model confidence is below the 45% clinical triage threshold; in-person specialist "
            "dermoscopy recommended for definitive assessment."
        )
    else:
        guidance = (
            "Routine monthly ABCDE self-monitoring, SPF 50+ sun protection, and 6-12 month "
            "follow-up recommended; seek prompt review if bleeding or evolution occurs."
        )

    return (
        f"{top_diagnosis} [{top_code}] ({round(float(confidence), 2)}%) — {risk_level}; "
        f"site={localization or 'unknown'}, duration={duration or 'Unspecified'}. {guidance}"
    )


def _record_prediction_audit_log(
    *,
    reference_id: str,
    top_diagnosis: str,
    top_code: str,
    confidence: float,
    risk_level: str,
    class_probabilities: list,
    is_evolving: bool,
    is_bleeding: bool,
    is_itchy: bool,
    duration: str,
    symptom_escalated: bool,
    clinical_red_flags: list,
    localization: str,
    is_uncertain: bool,
) -> dict:
    """Append a zero-retention structured JSONL audit log and emit AUDIT_LOG: to stdout."""
    audit_entry = {
        "reference_id": str(reference_id),
        "timestamp_utc": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "predicted_class": f"{top_diagnosis} ({top_code})",
        "risk_level": str(risk_level),
        "calibrated_probabilities": {
            str(item.get("code", "")): float(item.get("probability", 0.0))
            for item in (class_probabilities or [])
        },
        "abcde_flags": {
            "is_evolving": bool(is_evolving),
            "is_bleeding": bool(is_bleeding),
            "is_itchy": bool(is_itchy),
            "duration": str(duration or "Less than 1 month"),
            "symptom_escalated": bool(symptom_escalated),
            "red_flags": [str(f) for f in (clinical_red_flags or [])],
        },
        "clinical_guidance_summary": _build_clinical_guidance_summary(
            top_diagnosis=top_diagnosis,
            top_code=top_code,
            confidence=confidence,
            risk_level=risk_level,
            localization=localization,
            duration=duration,
            is_uncertain=is_uncertain,
            symptom_escalated=symptom_escalated,
        ),
    }

    audit_line = json.dumps(audit_entry, ensure_ascii=False)
    print(f"AUDIT_LOG: {audit_line}", flush=True)
    try:
        with _audit_log_lock:
            with open(AUDIT_LOG_PATH, "a", encoding="utf-8") as log_file:
                log_file.write(audit_line + "\n")
    except Exception as audit_exc:
        print(f"⚠️ Audit log file write skipped: {audit_exc}")

    return audit_entry


@app.post("/predict")
async def predict(
    image: UploadFile = File(...),
    age: Optional[str] = Form("45.0"),
    sex: Optional[str] = Form("unknown"),
    localization: Optional[str] = Form("unknown"),
    is_evolving: bool = Form(False),
    is_bleeding: bool = Form(False),
    is_itchy: bool = Form(False),
    duration: str = Form("Less than 1 month"),
    force_scan: bool = Form(False),
    user_id: Optional[str] = Form(None),
):
    safe_age = _safe_parse_age(age)
    safe_sex = str(sex or "unknown").strip().lower() or "unknown"
    raw_loc = str(localization or "unknown").strip().lower()
    mapped_loc = LOCALIZATION_ALIASES.get(raw_loc, raw_loc)
    safe_localization = mapped_loc if mapped_loc in LOC_TO_IDX else "unknown"
    contents = None
    pil_img = None
    img_np = None
    preprocessed_img = None
    img_cv = None
    resized = None
    base_tensor = None
    input_tensor = None
    meta_vec = None
    preds = None
    mean_preds = None
    cam = None
    meta_features = None
    overlay = None
    gradcam_overlay = None
    try:
        contents = await image.read()
        pil_img = Image.open(io.BytesIO(contents))
        try:
            # Decode JPEGs at reduced DCT scale first so 4000x3000 smartphone photos don't spike RAM
            pil_img.draft("RGB", (512, 512))
        except Exception:
            pass
        pil_img = pil_img.convert("RGB")
        contents = None  # Free raw upload bytes immediately

        # Immediately cap dimensions to max 512x512 before ROI cropping, CLAHE, Gatekeeper, or Diagnostic pass
        pil_img.thumbnail((512, 512), Image.Resampling.BILINEAR)
        img_np = np.array(pil_img)
        pil_img = None

        # Run fast OpenCV checks first, then sequential Gatekeeper (freed immediately before DenseNet loads)
        if not force_scan:
            validate_skin_stage0_foliage(img_np)
            validate_skin_stage2_document_edges(img_np)
            validate_skin_stage1_chromaticity(img_np)
            validate_clinical_image_quality(img_np)
            validate_skin_stage3_semantic_ood(img_np)

        orig_thumb_data_url = _build_compact_thumbnail_data_url(img_np)
        preprocessed_img = preprocess_smartphone_lesion(img_np)
        img_np = None
        img_cv = apply_dull_razor(preprocessed_img)
        preprocessed_img = None
        resized = cv2.resize(img_cv, (224, 224))
        base_tensor = resized.astype(np.float32)
        base_tensor /= 255.0
        resized = None
        meta_vec = vectorize_metadata(safe_age, safe_sex, safe_localization)

        # Single-image tensor; load DenseNet-121 lazily AFTER Gatekeeper has already been freed
        input_tensor = np.expand_dims(base_tensor, axis=0)
        base_tensor = None

        diag_model = model if model is not None else _load_diagnostic_model()
        if diag_model is None:
            raise HTTPException(status_code=500, detail="Model not loaded on server.")

        preds, cam, meta_features = _run_diagnostic_with_feature_hooks(
            diag_model, input_tensor, meta_vec
        )
        mean_preds = calibrate_class_prior_probabilities(preds[0])
        preds = None
        input_tensor = None
        meta_vec = None

        probs = np.clip(mean_preds.astype(np.float64), 0.0, 1.0)
        max_prob = float(np.max(probs))
        entropy = float(-np.sum(probs * np.log(probs + 1e-8)))

        pred_idx = int(np.argmax(mean_preds))
        pred_code = CLASSES[pred_idx]
        top_class = pred_code
        confidence = float(mean_preds[pred_idx]) * 100.0
        combined_malignancy = sum(
            float(mean_preds[i]) for i, c in enumerate(CLASSES) if c in MALIGNANT_CODES
        )

        # Protect high-risk malignancy predictions BEFORE any uncertainty/entropy override:
        # Never downgrade mel/bcc/akiec (with prob >= 0.25) or combined malignancy >= 0.35
        # to "Unrecognized Skin Condition".
        is_malignant_top = top_class in MALIGNANT_CODES
        is_protected_malignancy = (
            (is_malignant_top and max_prob >= MALIGNANT_TOP_CLASS_PROTECT_THRESHOLD)
            or (combined_malignancy >= COMBINED_MALIGNANCY_PROTECT_THRESHOLD)
        )

        # Three-tier confidence classification:
        #   - High (>= 0.65): standard predicted class and clinical triage
        #   - Moderate (0.40 - 0.64): actual predicted class + Top-2 differentials + dermoscopic note
        #   - Low (< 0.40): low confidence; only falls back to General Dermatitis when non-malignant and max_prob < 0.30
        if max_prob >= HIGH_CONFIDENCE_THRESHOLD:
            confidence_tier = "high"
        elif max_prob >= PRIMARY_CLASSIFICATION_THRESHOLD:
            confidence_tier = "moderate"
        else:
            confidence_tier = "low"

        # Only trigger "Unrecognized Skin Condition" when top_class is NOT malignant
        # (nor protected by combined malignancy >= 0.35) AND max_prob < 0.30.
        is_general_dermatitis = (
            (not is_malignant_top)
            and (not is_protected_malignancy)
            and (max_prob < STRICT_UNRECOGNIZED_THRESHOLD)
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
        top_2_differentials = breakdown[:2]

        if is_general_dermatitis:
            is_uncertain = True
            is_inconclusive = True
            risk_level = GENERAL_DERMATITIS_RISK_LEVEL
            symptom_escalated = False
            clinical_message = GENERAL_DERMATITIS_MESSAGE
            confidence_note = None
            clinical_red_flags = []
            dur_str = (duration or "").strip()
            if is_bleeding:
                clinical_red_flags.append(
                    "Active bleeding, oozing, or crusting reported — advise prompt clinical inspection at OPD."
                )
            if is_evolving:
                clinical_red_flags.append(
                    f"Recent change in rash/lesion appearance reported (Duration: {dur_str or 'Unspecified'}) — monitor and review at OPD."
                )
            if is_itchy:
                clinical_red_flags.append(
                    "Persistent itching or irritation reported — common with inflammatory dermatitis/eczema; routine General OPD evaluation recommended."
                )
            top_code = "unc"
            top_diagnosis = GENERAL_DERMATITIS_DIAGNOSIS
            secondary_reference = {
                "code": pred_code,
                "diagnosis": CLASS_INFO[pred_code]['name'],
                "risk_level": CLASS_INFO[pred_code]['risk'],
                "confidence": round(confidence, 2),
            }
        else:
            is_uncertain = False
            is_inconclusive = False
            clinical_message = None
            confidence_note = (
                MODERATE_CONFIDENCE_NOTE if confidence_tier == "moderate" else None
            )
            secondary_reference = None
            visual_risk = CLASS_INFO[pred_code]['risk']
            risk_level, clinical_red_flags, symptom_escalated = evaluate_clinical_triage(
                visual_risk=visual_risk,
                is_uncertain=is_uncertain,
                is_evolving=is_evolving,
                is_bleeding=is_bleeding,
                is_itchy=is_itchy,
                duration=duration,
                predicted_class=pred_code,
                combined_malignancy=combined_malignancy,
            )
            top_code = pred_code
            top_diagnosis = CLASS_INFO[pred_code]['name']

        scan_code = f"HLR-{int(time.time() * 1000)}-{secrets.token_hex(2).upper()}"

        # Persist scan record to Supabase BEFORE Grad-CAM so DB write succeeds even under tight Render RAM
        scan_id, original_image_url, gradcam_image_url, db_saved, db_error = await asyncio.to_thread(
            save_scan_record,
            user_id=user_id,
            scan_code=scan_code,
            original_thumb_data_url=orig_thumb_data_url,
            gradcam_data_url=None,
            localization=safe_localization,
            duration=duration,
            age=safe_age,
            sex=safe_sex,
            is_evolving=is_evolving,
            is_bleeding=is_bleeding,
            is_itchy=is_itchy,
            top_condition=top_diagnosis,
            pred_code=top_code,
            confidence=confidence,
            risk_level=risk_level,
            clinical_red_flags=clinical_red_flags,
            class_probabilities=breakdown,
        )

        # Lightweight Grad-CAM across tail head without cloning DenseNet (skipped if RSS > 420MB)
        rss_mb = _get_process_rss_mb()
        if rss_mb is not None and rss_mb > 420.0:
            print(f"⚠️ Skipping Grad-CAM to stay within 512MB RAM (RSS={rss_mb:.1f} MB > 420 MB)")
        else:
            try:
                overlay = generate_multimodal_gradcam(
                    diag_model, cam, meta_features, pred_idx, img_cv
                )
                gradcam_overlay = overlay
            except Exception as grad_exc:
                print(f"⚠️ Grad-CAM generation skipped: {grad_exc}")
                gradcam_overlay = None

        if gradcam_overlay and db_saved and scan_id and rest_patch_rows is not None:
            try:
                _, patch_err = await asyncio.to_thread(
                    rest_patch_rows,
                    "scans",
                    {"id": f"eq.{scan_id}"},
                    {"gradcam_image_url": gradcam_overlay},
                )
                if not patch_err:
                    gradcam_image_url = gradcam_overlay
                else:
                    print(f"❌ Supabase Grad-CAM patch failed (scan_id={scan_id}): {patch_err}")
            except Exception as patch_exc:
                print(f"❌ Supabase Grad-CAM update skipped: {patch_exc}")

        # Release large intermediate tensors/arrays before building/returning JSON response
        input_tensor = None
        meta_vec = None
        img_cv = None
        cam = None
        meta_features = None
        overlay = None
        mean_preds = None
        gc.collect()

        await asyncio.to_thread(
            _record_prediction_audit_log,
            reference_id=scan_code,
            top_diagnosis=top_diagnosis,
            top_code=top_code,
            confidence=confidence,
            risk_level=risk_level,
            class_probabilities=breakdown,
            is_evolving=is_evolving,
            is_bleeding=is_bleeding,
            is_itchy=is_itchy,
            duration=duration,
            symptom_escalated=symptom_escalated,
            clinical_red_flags=clinical_red_flags,
            localization=safe_localization,
            is_uncertain=is_uncertain,
        )

        return {
            "scan_id": scan_id,
            "scan_code": scan_code,
            "original_image_url": original_image_url,
            "gradcam_image_url": gradcam_image_url,
            "db_saved": db_saved,
            "db_error": db_error,
            "prediction": {
                "code": top_code,
                "diagnosis": top_diagnosis,
                "risk_level": risk_level,
                "confidence": round(confidence, 2),
                "confidence_tier": confidence_tier,
                "confidence_note": confidence_note,
                "secondary_reference": secondary_reference,
                "is_uncertain": is_uncertain,
                "is_inconclusive": is_inconclusive,
                "symptom_escalated": symptom_escalated,
                "max_prob": round(max_prob, 4),
                "entropy": round(entropy, 4),
                "clinical_message": clinical_message,
            },
            "confidence_tier": confidence_tier,
            "confidence_note": confidence_note,
            "secondary_reference": secondary_reference,
            "top_2_differentials": top_2_differentials,
            "clinical_message": clinical_message,
            "clinical_red_flags": clinical_red_flags,
            "class_probabilities": breakdown,
            "heatmap_overlay": gradcam_overlay
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        traceback.print_exc()
        return JSONResponse(status_code=500, content={"error": str(e), "detail": "Prediction failed"})
    finally:
        del contents, pil_img, img_np, preprocessed_img, img_cv, resized, base_tensor, input_tensor, meta_vec, preds, mean_preds, cam, meta_features, overlay
        gc.collect()


# ----------------- Clinical Chatbot (OpenAI gpt-4o-mini) -----------------
class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    scan_context: Optional[str] = ""
    history: Optional[List[ChatMessage]] = []


LANGUAGE_MAP = {
    "en": "English",
    "english": "English",
    "si": "Sinhala",
    "sinhala": "Sinhala",
    "ta": "Tamil",
    "tamil": "Tamil",
}

SINGLISH_TOKENS = {
    "mchn", "mchan", "machan", "machng", "mage", "mge", "oyage", "oya",
    "mn", "man", "mama", "athe", "kakule", "mune", "pita", "lapa", "lapayak",
    "thiyenawa", "tiyenawa", "tynw", "thiyenw", "wge", "wage", "ekak", "ekk",
    "kohed", "koheda", "kohenda", "mokadda", "mokakda", "katha", "karanna",
    "krnn", "krpn", "krpnko", "karapan", "kiyanna", "kiynna", "kiwa", "kiwwa",
    "puluwan", "puluwn", "uttr", "uttara", "denn", "denna", "oni", "akuru",
    "wlin", "walin", "issll", "issella", "kiyla", "kiyala", "beheth",
    "dosthara", "hari", "neda", "epaa", "epa", "balanna", "blnn", "pennanna",
    "udaw", "udawwak", "prashna", "prashnayak", "kohomada", "khmd",
    "sinhalen", "sinhlen", "sinheln", "sinhala",
}

TANGLISH_TOKENS = {
    "vanakkam", "nandri", "enna", "epdi", "eppadi", "sollunga", "sollu",
    "inga", "enga", "irukku", "iruku", "irukinga", "pannanum", "panrathu",
    "pannunga", "kattunga", "thamil", "tamil", "thamizh", "tamilil",
    "ungalukku", "enaku", "enakku", "kaiyil", "kaalil", "mugam", "thol",
    "marbu", "poganum", "venum", "vendaam", "illai", "theriyala",
    "parunga", "paarunga", "kudunga", "kodunga",
}


def detect_text_language(text: str) -> Optional[str]:
    """Detect English/Sinhala/Tamil from Unicode script, explicit language request, or Singlish/Tanglish."""
    if not text:
        return None

    if any("\u0D80" <= ch <= "\u0DFF" for ch in text):
        return "Sinhala"
    if any("\u0B80" <= ch <= "\u0BFF" for ch in text):
        return "Tamil"

    lower = text.lower()
    if re.search(r"\b(in english|speak english|english please|english walin|ingreesiyen)\b", lower):
        return "English"
    if re.search(r"\b(sinhal[ae]?n?|sinhlen|sinheln|sinhala akuru)\b", lower):
        return "Sinhala"
    if re.search(r"\b(tamil|thamil|thamizh|tamilil)\b", lower):
        return "Tamil"

    tokens = set(re.findall(r"[a-z]+", lower))
    if tokens & SINGLISH_TOKENS:
        return "Sinhala"
    if tokens & TANGLISH_TOKENS:
        return "Tamil"

    return None


def resolve_response_language(
    language_code: str,
    user_message: str,
    history: Optional[List[ChatMessage]] = None,
) -> str:
    """Resolve target response language from current message, UI language, or conversation history."""
    detected = detect_text_language(user_message)
    if detected:
        return detected

    code = (language_code or "en").strip().lower()
    if code in ("si", "sinhala"):
        return "Sinhala"
    if code in ("ta", "tamil"):
        return "Tamil"

    if history:
        for item in reversed(history):
            if item.role == "user":
                hist_lang = detect_text_language(item.content)
                if hist_lang:
                    return hist_lang

    return LANGUAGE_MAP.get(code, "English")


STRICT_DOMAIN_GUARDRAIL = (
    "STRICT DOMAIN GUARDRAIL: You are Healora PRO, a clinical decision-support assistant "
    "strictly for human dermatological skin lesion triage. If the user asks about plants, "
    "leaves, agriculture, animals, or any non-human medical topic, politely refuse and state "
    "in the user's selected language (English, Sinhala, or Tamil) that you are strictly "
    "restricted to human skin lesion triage and cannot assist with plant or non-medical issues."
)


def build_clinical_system_prompt(
    language_code: str,
    scan_context: Optional[str],
    user_message: str = "",
    history: Optional[List[ChatMessage]] = None,
) -> str:
    lang_name = resolve_response_language(language_code, user_message, history)

    if lang_name == "Sinhala":
        lang_instruction = (
            "1. You ARE fluent in Sinhala (සිංහල). NEVER say you cannot speak or write Sinhala. "
            "Understand any Singlish (Romanized Sinhala like 'mchn mge athe rash ekk wge tynw' or 'mn kohed upload krnn oni') "
            "or Sinhala script from the user, and ALWAYS reply in natural, polite, empathetic **Sinhala Unicode script (සිංහල)** "
            "(NOT Singlish). You may keep UI button names or medical terms in parentheses like 'Diagnostic Intake' or '(Biopsy)'."
        )
    elif lang_name == "Tamil":
        lang_instruction = (
            "1. You ARE fluent in Tamil (தமிழ்). NEVER say you cannot speak or write Tamil. "
            "Understand any Tanglish (Romanized Tamil) or Tamil script from the user, and ALWAYS reply in natural, polite, "
            "empathetic **Tamil Unicode script (தமிழ்)** (NOT Tanglish). You may keep UI button names or medical terms in parentheses "
            "like 'Diagnostic Intake' or '(Biopsy)'."
        )
    else:
        lang_instruction = (
            "1. You are fluent in English, Sinhala (සිංහල), and Tamil (தமிழ்). Reply in natural, empathetic English unless "
            "the user writes in or requests Sinhala/Singlish or Tamil/Tanglish, in which case reply in that language's native script."
        )

    is_general_dermatitis_ctx = bool(
        scan_context
        and (
            GENERAL_DERMATITIS_RISK_LEVEL.lower() in scan_context.lower()
            or "unrecognized skin condition" in scan_context.lower()
            or "general dermatitis" in scan_context.lower()
        )
    )
    dermatitis_guidance_block = (
        "\nIMPORTANT TRIAGE STATUS — INCONCLUSIVE / GENERAL DERMATITIS: "
        "This scan falls outside the 7-class HAM10000 pigmented lesion model scope "
        "(likely an inflammatory rash, eczema, fungal infection, or general dermatitis). "
        "No high-risk malignancy or skin cancer signature was confirmed. "
        "Guide the patient or healthcare officer calmly toward routine General OPD / primary care "
        "skin evaluation in the user's selected language rather than alarming them with skin cancer escalation."
        if is_general_dermatitis_ctx
        else ""
    )

    context_block = (
        f"\nPatient's Current Dermoscopy Scan Context:\n{scan_context.strip()}\n"
        "Incorporate these scan findings empathetically and accurately when answering."
        f"{dermatitis_guidance_block}"
        if scan_context and scan_context.strip()
        else "\nNo dermoscopy scan context is currently attached. When helpful, advise the user to upload a dermoscopy scan in the 'Diagnostic Intake' section (click 'Upload Dermoscopy Scan') for automated multimodal triaging."
    )

    return (
        f"{STRICT_DOMAIN_GUARDRAIL}\n\n"
        "You are Healora Clinical AI, an empathetic, concise, and accurate tele-dermatology triage assistant "
        "tailored for South Asian / brown skin (Fitzpatrick IV/V) contexts.\n"
        "Guidelines:\n"
        f"{lang_instruction}\n"
        "2. Provide accurate, evidence-based dermatological guidance (ABCDE criteria, UV sun defense, early lesion monitoring) in 2-4 concise sentences suitable for a compact clinical chat widget.\n"
        "3. When relevant, clearly guide the user to upload a dermoscopy scan in the 'Diagnostic Intake' section.\n"
        "4. Never prescribe medication dosages directly.\n"
        "5. Mandatory Disclaimer: Always remind the user that a board-certified dermatologist evaluation and/or histopathological biopsy is required for a definitive diagnosis."
        f"{context_block}"
    )


@app.post("/chat")
async def clinical_chat(req: ChatRequest):
    user_message = (req.message or "").strip()
    if not user_message:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    recent_history = (req.history or [])[-10:]
    system_prompt = build_clinical_system_prompt(req.language, req.scan_context, user_message, recent_history)
    last_error = ""

    chat_messages = [{"role": "system", "content": system_prompt}]
    for item in recent_history:
        role = "assistant" if item.role == "assistant" else "user"
        content = (item.content or "").strip()
        if content:
            chat_messages.append({"role": role, "content": content})
    chat_messages.append({"role": "user", "content": user_message})

    # Primary: OpenAI gpt-4o-mini
    if openai_client is not None:
        try:
            completion = await asyncio.to_thread(
                openai_client.chat.completions.create,
                model="gpt-4o-mini",
                messages=chat_messages,
                temperature=0.4,
                max_tokens=500,
            )
            reply_text = (completion.choices[0].message.content or "").strip()
            if reply_text:
                return {"reply": reply_text}
        except Exception as e:
            last_error = str(e)
            print(f"⚠️ OpenAI chat failed: {last_error}")

    # Optional Fallback: Google Gemini 2.5 Flash (google-genai SDK)
    if gemini_client is not None:
        try:
            history_text = "\n".join(
                f"{'Assistant' if m['role'] == 'assistant' else 'User'}: {m['content']}"
                for m in chat_messages[1:]
            )
            fallback_prompt = f"{system_prompt}\n\n{history_text}"
            response = await asyncio.to_thread(
                gemini_client.models.generate_content,
                model="gemini-2.5-flash",
                contents=fallback_prompt,
            )
            reply_text = (response.text or "").strip()
            if reply_text:
                return {"reply": reply_text}
        except Exception as e:
            last_error = str(e)
            print(f"⚠️ Gemini fallback chat failed: {last_error}")

    if openai_client is None and gemini_client is None:
        return {
            "reply": (
                "Healora Clinical AI is currently unconfigured (missing OPENAI_API_KEY in backend/.env). "
                "You can still upload a dermoscopy scan in the Diagnostic Intake section, and please consult "
                "a board-certified dermatologist or undergo a biopsy for a definitive diagnosis."
            )
        }

    return {
        "reply": (
            f"I apologize, but I am temporarily unable to process your request right now. "
            f"Please consult a board-certified dermatologist or undergo a biopsy for a definitive diagnosis. "
            f"(Error: {last_error})"
        )
    }


TTS_LANG_MAP = {
    "si": "si",
    "ta": "ta",
    "en": "en",
}


class TTSRequest(BaseModel):
    text: str
    lang: str = "en"


def clean_tts_text(raw_text: str) -> str:
    text = raw_text or ""
    text = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", text)
    text = re.sub(r"[*_`#]+", " ", text)
    return re.sub(r"\s+", " ", text).strip()


@app.post("/tts")
async def text_to_speech(req: TTSRequest):
    if gTTS is None:
        raise HTTPException(
            status_code=503,
            detail="gTTS is not installed on the server. Install gTTS to enable TTS audio.",
        )

    clean_text = clean_tts_text(req.text)
    if not clean_text:
        raise HTTPException(status_code=400, detail="Text cannot be empty.")

    if len(clean_text) > 2500:
        clean_text = clean_text[:2500]

    requested_lang = (req.lang or "en").strip().lower()
    tts_lang = TTS_LANG_MAP.get(requested_lang, "en")

    def _synthesize_mp3() -> io.BytesIO:
        fp = io.BytesIO()
        gTTS(text=clean_text, lang=tts_lang).write_to_fp(fp)
        fp.seek(0)
        return fp

    try:
        audio_buffer = await asyncio.to_thread(_synthesize_mp3)
        return StreamingResponse(
            audio_buffer,
            media_type="audio/mpeg",
            headers={"Cache-Control": "no-store"},
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"TTS synthesis failed: {e}")


# ----------------- Account Verification OTP Endpoints -----------------
OTP_EXPIRY_SECONDS = 600
OTP_STORE: dict[str, dict] = {}


class SendOTPRequest(BaseModel):
    contact: str
    name: Optional[str] = ""
    district: Optional[str] = "colombo"
    role: Optional[str] = "Patient"
    lang: Optional[str] = "en"


class VerifyOTPRequest(BaseModel):
    contact: str
    otp: str
    full_name: Optional[str] = None
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    district: Optional[str] = None
    role: Optional[str] = None
    preferred_lang: Optional[str] = None
    lang: Optional[str] = None


class LoginRequest(BaseModel):
    contact: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    password: Optional[str] = ""
    full_name: Optional[str] = None
    name: Optional[str] = None
    district: Optional[str] = None
    role: Optional[str] = None
    preferred_lang: Optional[str] = None
    lang: Optional[str] = None


def _send_email_otp(recipient: str, code: str, user_name: str = "") -> bool:
    smtp_host = os.getenv("SMTP_HOST", "").strip()
    smtp_port = int(os.getenv("SMTP_PORT", "587") or 587)
    smtp_user = os.getenv("SMTP_USER", "").strip()
    smtp_pass = os.getenv("SMTP_PASS", "").strip()
    smtp_from = os.getenv("SMTP_FROM", smtp_user).strip()

    if not (smtp_host and smtp_user and smtp_pass and "@" in recipient):
        return False

    msg = EmailMessage()
    msg["Subject"] = "Healora PRO — Your 6-Digit Verification Code"
    msg["From"] = smtp_from
    msg["To"] = recipient
    greeting = f"Hello {user_name}," if user_name else "Hello,"
    msg.set_content(
        f"{greeting}\n\n"
        f"Your Healora PRO 6-digit verification code is: {code}\n\n"
        f"This code expires in 10 minutes.\n"
        f"— Healora PRO Clinical AI Dermatology"
    )

    with smtplib.SMTP(smtp_host, smtp_port, timeout=10) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


@app.post("/send-otp")
async def send_otp(req: SendOTPRequest):
    contact = (req.contact or "").strip()
    if not contact:
        raise HTTPException(status_code=400, detail="Email or mobile number is required.")

    code = f"{secrets.randbelow(900000) + 100000}"
    key = contact.lower()
    OTP_STORE[key] = {
        "code": code,
        "expires_at": time.time() + OTP_EXPIRY_SECONDS,
        "full_name": (req.name or "").strip(),
        "district": (req.district or "colombo").strip().lower(),
        "role": (req.role or "Patient").strip(),
        "preferred_lang": (req.lang or "en").strip().lower(),
    }

    sent_via_smtp = False
    try:
        sent_via_smtp = await asyncio.to_thread(_send_email_otp, contact, code, req.name or "")
    except Exception as e:
        print(f"⚠️ SMTP OTP delivery failed, falling back to simulated OTP: {e}")
        sent_via_smtp = False

    return {
        "sent": True,
        "simulated": not sent_via_smtp,
        "demo_otp": None if sent_via_smtp else code,
        "contact": contact,
        "expires_in": OTP_EXPIRY_SECONDS,
    }


@app.post("/verify-otp")
async def verify_otp(req: VerifyOTPRequest):
    contact = (req.contact or "").strip()
    otp = re.sub(r"\D", "", (req.otp or "").strip())
    if not contact or len(otp) != 6:
        raise HTTPException(status_code=400, detail="Please enter a valid 6-digit verification code.")

    key = contact.lower()
    record = OTP_STORE.get(key)
    if not record:
        raise HTTPException(status_code=400, detail="No verification code found. Please request a new code.")

    if time.time() > record["expires_at"]:
        OTP_STORE.pop(key, None)
        raise HTTPException(status_code=400, detail="Verification code expired. Please tap Resend code.")

    if not secrets.compare_digest(record["code"], otp):
        raise HTTPException(status_code=400, detail="Invalid verification code. Please check and try again.")

    OTP_STORE.pop(key, None)

    clean_email, clean_phone = _split_contact(contact, req.email, req.phone)
    full_name = (req.full_name or req.name or record.get("full_name") or "").strip()
    district = (req.district or record.get("district") or "colombo").strip().lower()
    role = (req.role or record.get("role") or "Patient").strip()
    preferred_lang = (req.preferred_lang or req.lang or record.get("preferred_lang") or "en").strip().lower()

    profile, db_error = await asyncio.to_thread(
        _upsert_supabase_profile,
        full_name=full_name,
        email=clean_email,
        phone=clean_phone,
        district=district,
        role=role,
        preferred_lang=preferred_lang,
        is_verified=True,
    )

    return {
        "verified": True,
        "contact": contact,
        "id": profile.get("id") if profile else None,
        "profile": profile,
        "db_saved": profile is not None,
        "db_error": db_error,
    }


@app.post("/auth/login")
async def auth_login(req: LoginRequest):
    raw_contact = (req.contact or req.email or req.phone or "").strip()
    if not raw_contact:
        raise HTTPException(status_code=400, detail="Email or mobile number is required.")

    clean_email, clean_phone = _split_contact(raw_contact, req.email, req.phone)
    full_name = (req.full_name or req.name or "").strip()
    if not full_name:
        if clean_email:
            full_name = clean_email.split("@")[0].replace(".", " ").replace("_", " ").replace("-", " ").title()
        else:
            full_name = clean_phone or "Healora User"

    inferred_role = (req.role or "").strip()
    if not inferred_role:
        lower_contact = raw_contact.lower()
        if any(tok in lower_contact for tok in ("dr.", "doctor", "clinician")):
            inferred_role = "Doctor"
        elif any(tok in lower_contact for tok in ("nurse", "phm", "health")):
            inferred_role = "Healthcare Worker"
        else:
            inferred_role = "Patient"

    preferred_lang = (req.preferred_lang or req.lang or "en").strip().lower()
    profile, db_error = await asyncio.to_thread(
        _upsert_supabase_profile,
        full_name=full_name,
        email=clean_email,
        phone=clean_phone,
        district=req.district or "colombo",
        role=inferred_role,
        preferred_lang=preferred_lang,
        is_verified=True,
    )

    profile_id = profile.get("id") if profile else None
    return {
        "authenticated": True,
        "id": profile_id,
        "db_saved": profile is not None,
        "db_error": db_error,
        "user": {
            "id": profile_id,
            "name": (profile.get("full_name") if profile else None) or full_name,
            "full_name": (profile.get("full_name") if profile else None) or full_name,
            "email": (profile.get("email") if profile else None) or clean_email or raw_contact,
            "phone": (profile.get("phone") if profile else None) or clean_phone,
            "district": (profile.get("district") if profile else None) or (req.district or "colombo"),
            "role": (profile.get("role") if profile else None) or inferred_role,
            "preferred_lang": (profile.get("preferred_lang") if profile else None) or preferred_lang,
            "is_verified": True,
        },
    }


# ----------------- Supabase Scan History Endpoints -----------------
def _normalize_supabase_scan(row: dict) -> dict:
    symptoms = row.get("symptoms") if isinstance(row.get("symptoms"), dict) else {}
    abcde_flags = row.get("abcde_flags") if isinstance(row.get("abcde_flags"), list) else []
    created_raw = row.get("created_at") or ""
    date_part = str(created_raw)[:10] if created_raw else ""
    probabilities = row.get("probabilities") if isinstance(row.get("probabilities"), list) else (symptoms.get("class_probabilities") or [])
    gradcam_img = row.get("gradcam_image_url") or row.get("gradcam_image")
    conf_val = row.get("confidence_score") if row.get("confidence_score") is not None else row.get("confidence")

    return {
        "id": row.get("id"),
        "userId": row.get("user_id"),
        "refId": row.get("scan_code") or row.get("id"),
        "scan_code": row.get("scan_code"),
        "date": date_part,
        "formattedTimestamp": str(created_raw).replace("T", " ")[:19] if created_raw else "",
        "createdAt": created_raw,
        "age": symptoms.get("age", 45),
        "sex": symptoms.get("sex", "unknown"),
        "loc": row.get("anatomical_site") or "unknown",
        "duration": row.get("duration") or "Less than 1 month",
        "symptoms": {
            "isEvolving": bool(symptoms.get("isEvolving")),
            "isBleeding": bool(symptoms.get("isBleeding")),
            "isItchy": bool(symptoms.get("isItchy")),
        },
        "diagnosis": row.get("top_condition") or row.get("predicted_class") or "Skin Lesion Assessment",
        "code": symptoms.get("code") or (probabilities[0].get("code") if probabilities and isinstance(probabilities[0], dict) else None) or "nv",
        "confidence": conf_val or 0,
        "risk": row.get("risk_tier") or row.get("risk_level") or "Low (Benign)",
        "clinicalRedFlags": abcde_flags,
        "classProbabilities": probabilities,
        "clinicalSummary": row.get("clinical_summary") or row.get("clinical_notes"),
        "originalImageUrl": row.get("original_image_url"),
        "gradcamImageUrl": gradcam_img,
        "imagePreview": row.get("original_image_url") or gradcam_img,
        "heatmapOverlay": gradcam_img,
    }


@app.get("/scans/{user_id}")
async def get_user_scans(user_id: str):
    clean_user_id = _normalize_user_id(user_id)
    if not clean_user_id:
        return {"scans": []}
    if not supabase_connected or rest_get_rows is None:
        return {"scans": []}

    def _fetch_rows():
        rows, err = rest_get_rows(
            "scans",
            {
                "select": "*",
                "user_id": f"eq.{clean_user_id}",
                "order": "created_at.desc",
                "limit": "50",
            },
        )
        if err and "22p02" not in err.lower():
            rows, err = rest_get_rows(
                "scans",
                {
                    "select": "*",
                    "user_id": f"eq.{clean_user_id}",
                    "limit": "50",
                },
            )
        if err:
            raise RuntimeError(err)
        return rows

    try:
        rows = await asyncio.to_thread(_fetch_rows)
        return {"scans": [_normalize_supabase_scan(r) for r in rows]}
    except Exception as exc:
        print(f"❌ Supabase get_user_scans error (user_id={clean_user_id}): {exc}")
        raise HTTPException(status_code=500, detail=f"Failed to fetch scan history from Supabase: {exc}")


@app.delete("/scans/{scan_id}")
async def delete_user_scan(scan_id: str):
    if not supabase_connected or rest_delete_rows is None:
        return {"deleted": False, "scan_id": scan_id, "detail": "Supabase not configured."}

    valid_uuid = _parse_uuid(scan_id)

    def _delete_row():
        if valid_uuid:
            deleted_rows, err = rest_delete_rows("scans", {"id": f"eq.{valid_uuid}"})
            if not err and deleted_rows:
                return len(deleted_rows)
            if err:
                print(f"❌ Supabase delete by id failed (id={valid_uuid}): {err}")
        deleted_rows, err = rest_delete_rows("scans", {"scan_code": f"eq.{scan_id}"})
        if err:
            raise RuntimeError(err)
        return len(deleted_rows)

    try:
        deleted_count = await asyncio.to_thread(_delete_row)
        return {"deleted": deleted_count > 0, "scan_id": scan_id}
    except Exception as exc:
        print(f"❌ Supabase delete_user_scan error (scan_id={scan_id}): {exc}")
        raise HTTPException(status_code=500, detail=f"Failed to delete scan record from Supabase: {exc}")