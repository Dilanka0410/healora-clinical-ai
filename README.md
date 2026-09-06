
# Healora PRO 🩺✨
### Explainable Multimodal AI Platform for Clinical Skin Lesion Triaging & Longitudinal Decision Support

[![DenseNet121](https://img.shields.io/badge/Backbone-DenseNet121-blue.svg)](https://pytorch.org)
[![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688.svg)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-Vite%20%2B%20Tailwind-61DAFB.svg)](https://react.dev)
[![PWA Ready](https://img.shields.io/badge/PWA-Installable-purple.svg)](https://web.dev/progressive-web-apps/)
[![Trilingual](https://img.shields.io/badge/UI-Trilingual%20(EN%2FSin%2FTamil)-orange.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

---

## 📖 Table of Contents
1. [Overview & Clinical Motivation](#-overview--clinical-motivation)
2. [Complete Feature Matrix (System Scope)](#-complete-feature-matrix-system-scope)
3. [Deep Technical Architecture & Multimodal Fusion](#-deep-technical-architecture--multimodal-fusion)
4. [Explainable AI (Grad-CAM) Mathematical Pipeline](#-explainable-ai-grad-cam-mathematical-pipeline)
5. [Longitudinal ABCDE 'Evolving' Tracking](#-longitudinal-abcde-evolving-tracking)
6. [Project Directory Structure](#-project-directory-structure)
7. [Tech Stack Breakdown](#-tech-stack-breakdown)
8. [Installation & Deployment Guide](#️-installation--deployment-guide)
9. [API Endpoints Reference](#-api-endpoints-reference)
10. [Clinical Disclaimer](#-clinical-disclaimer)

---

## 🚀 Overview & Clinical Motivation
**Healora PRO** is an advanced, production-grade clinical AI web application engineered to bridge the healthcare accessibility gap in dermatological screening. In resource-constrained or remote clinical outposts, specialized dermatologists are scarce. Healora empowers frontline healthcare workers with rapid, AI-driven risk stratification, while rigorously maintaining clinical transparency and explainability.

---

## 🌟 Complete Feature Matrix (System Scope)

### 1. Multimodal Deep Learning Engine
* **DenseNet121 Neural Backbone:** Fine-tuned to classify 7 primary skin lesion categories (Melanoma, Basal Cell Carcinoma, Benign Keratosis, Actinic Keratosis, Melanocytic Nevi, Vascular Lesions, and Dermatofibroma).
* **Multimodal Metadata Fusion:** Integrates image pixel tensors with tabular patient covariates (Age, Biological Sex, Anatomical Localization) prior to the classification head.
* **Test-Time Augmentation (TTA):** Employs 5-fold TTA during inference to stabilize predictions against lighting or angle shifts.

### 2. Explainable & Responsible AI (XAI)
* **Grad-CAM Heatmap Visualizer:** Generates deep morphological attention maps spotlighting the exact structural pixels influencing the model's risk stratification.
* **Low-Confidence Uncertainty Guardrails:** Automatically triggers warning banners when prediction metrics drop below optimal thresholds, preventing blind AI reliance.

### 3. Longitudinal & Evolution Tracking
* **Side-by-Side Comparison Modal:** Allows clinicians to select and contrast two serial captures of identical lesions over time to evaluate the ABCDE **'Evolving'** metric.
* **Local Triage Registry:** Secure session persistence (LocalStorage/IndexedDB) storing audit histories for longitudinal monitoring.

### 4. Trilingual Accessibility & PWA Resilience
* **Trilingual Clinical UI:** Fully localized accessibility in **English, Sinhala (සිංහල), and Tamil (தமிழ்)**.
* **Progressive Web App (PWA):** Equipped with service workers allowing offline installation for field clinic deployments.
* **Live Camera Viewfinder:** Real-time webcam capture featuring a 1:1 circular reticle cropping viewfinder.

### 5. Clinical Dossier & Reporting
* **Professional Hospital Letterhead:** Print-ready dossier layouts featuring hospital metadata, digital node verification badges, and exact color rendering.

---

## 🧠 Deep Technical Architecture & Multimodal Fusion

### 1. Computer Vision Backbone (DenseNet121)
Utilizes dense feature propagation where each layer connects to every subsequent layer, mitigating vanishing gradients and maximizing parameter efficiency for dermoscopic analysis.

### 2. Multimodal Covariate Integration Pipeline
Tabular patient features are normalized and concatenated into the classification stream:
- **Age Normalization:** Scaled between $[0, 1]$.
- **Biological Sex & Localization:** One-hot encoded categorical vectors boosting diagnostic specificity.

---

## 🔬 Explainable AI (Grad-CAM) Mathematical Pipeline
To eradicate "black-box" opacity, Healora implements Class Activation Mapping:
1. **Target Activation Gradients:** Computes gradients of class score $y^c$ with respect to feature maps $A^k$.
2. **Global Average Pooling Weights:** $$\alpha_k^c = \frac{1}{Z} \sum_{i} \sum_{j} \frac{\partial y^c}{\partial A_{i,j}^k}$$
3. **Heatmap Generation:** Weighted feature combinations passed through a ReLU activation:
   $$L_{\text{Grad-CAM}}^c = \text{ReLU}\left(\sum_{k} \alpha_k^c A^k\right)$$

---

## 📂 Project Directory Structure

```text
healora-pro/
├── backend/
│   ├── models/                # Trained PyTorch state_dict checkpoints (.pth)
│   ├── utils/                 # Image preprocessing tensors, Grad-CAM hooks & TTA
│   ├── main.py                # FastAPI server, CORS middleware & /predict pipeline
│   └── requirements.txt       # Pinned Python package dependencies
│
├── frontend/
│   ├── public/                # PWA manifest.json, Service Workers & static assets
│   ├── src/
│   │   ├── App.jsx            # Main React dashboard, trilingual dictionaries & UI state
│   │   ├── main.jsx           # React DOM root mounting
│   │   └── index.css          # Tailwind CSS directives & media print rules
│   ├── package.json           # Node scripts & dependencies
│   └── vite.config.js         # Vite bundler configuration
│
├── .gitignore                 # Version control exclusions (venv, node_modules)
└── README.md                  # Comprehensive academic system documentation

```

---

## 🛠️ Tech Stack Breakdown

* **Deep Learning & Computer Vision:** PyTorch, Torchvision, DenseNet121, OpenCV, Pillow, NumPy.
* **Backend Framework:** Python, FastAPI, Uvicorn (ASGI server), Pydantic validation, python-multipart.
* **Frontend Dashboard:** React, Vite, Tailwind CSS, Lucide React Icons.
* **Storage & Offline Resilience:** LocalStorage Triage Registry, Progressive Web App (PWA) Service Workers.

---

## ⚙️ Installation & Deployment Guide

### Prerequisites

* Python 3.9+
* Node.js 18+ and npm

### 1. Clone the Repository

```bash
git clone [https://github.com/YOUR_USERNAME/healora-pro.git](https://github.com/YOUR_USERNAME/healora-pro.git)
cd healora-pro

```

### 2. Configure and Run the Backend API

```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
uvicorn main:app --reload --port 8000

```

*The FastAPI inference server will initialize at `http://127.0.0.1:8000`.*

### 3. Configure and Run the Frontend Application

Open a separate terminal window:

```bash
cd frontend
npm install
npm run dev

```

*The React dashboard will run at `http://localhost:5173`.*

---

## 🔌 API Endpoints Reference

| Endpoint | Method | Payload Parameters | Description |
| --- | --- | --- | --- |
| `/` | `GET` | None | System health check and heartbeat status. |
| `/predict` | `POST` | Multipart Form (`image`, `age`, `sex`, `localization`) | Executes multimodal DenseNet121 tensor evaluation, risk stratification, and Grad-CAM overlay generation. |

---

## 📄 Clinical Disclaimer

*Healora PRO is intended solely as an assistive clinical decision-support system (CDSS) for triaging and preliminary risk prioritization. Histopathological biopsy and certified dermatological evaluation remain the absolute gold standard for definitive malignant diagnosis.*

---

---

## 🎬 System Demonstration & Clinical Walkthrough

> Watch the full end-to-end clinical workflow, multimodal metadata ingestion, Grad-CAM explainability, and live reticle viewfinder in action (Duration: 2m 11s).

[![Healora PRO Video Demo](https://img.youtube.com/vi/pN-PZn656C4/maxresdefault.jpg)](https://youtu.be/pN-PZn656C4)

*(Click the preview image above to play the full demo video on YouTube)*

---

```

```