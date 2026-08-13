# 🌾 KrishiDrishti — AI-Powered Smart Agriculture Assistant

> **AAYAM TECHFEST 2026 — Autonomous AI Agent System & Plant Pathology Engine**  
> Powered by **Google Antigravity SDK** & **Google Gemini Vision**

---

## 📌 Overview

**KrishiDrishti (कृषिदृष्टि - किसान मित्र)** is an AI-driven, multi-lingual agricultural diagnostic and decision-support system built for farmers across Jharkhand and All-India. It integrates advanced **computer vision pathology**, **agronomic crop recommendation**, **real-time weather intelligence**, **mandi market price analytics**, and **smart irrigation scheduling** into a single glassmorphic, mobile-friendly web application.

---

## ✨ Key Features

### 1. 🍃 Paudh Sanjeevani — Plant Disease Diagnosis (Computer Vision)
- **Multi-Crop Pathology**: Instant diagnosis for Potato, Tomato, Rice, Wheat, Maize, Cotton, Brinjal, Chilli, and more.
- **Dual AI Diagnostic Engine**:
  - **Gemini Vision (Cloud)**: Deep visual pathology using Google's vision models.
  - **PIL Pathology Matrix (Edge/Offline)**: Color spectrum, chlorosis, and necrotic lesion analysis for fast, offline-capable leaf inspection.
- **Visual Bounding Box**: Highlights exact infection areas on leaf blades.
- **Actionable Cures**: Organic remedies (देशी उपाय), safe chemical treatments, and preventive field advice.

### 2. 🌱 Fasal Samriddhi — Soil & Climate Crop Recommender
- Recommends optimal crops based on N-P-K soil nutrients, pH levels, geographic region, and season (Kharif/Rabi/Zaid).
- Pre-configured 1-Tap soil presets (Red Loamy Soil of Jharkhand, Alluvial Soil, etc.).

### 3. 🌤️ Weather Advisor & Extremes Alert
- Real-time 7-day weather forecast with localized agricultural advisories and rainfall alerts.

### 4. 📊 Mandi Bhav — Real-Time Commodity Price Analytics
- Market price trends and price direction indicators across regional mandis (Ranchi, Hazaribagh, UP, Bihar, Punjab).

### 5. 💧 Jaldrishti — Smart Irrigation Planner
- Calculates precise water requirements based on crop growth stage, soil type, and current moisture percentage.

### 6. 🗣️ Multilingual & Voice Assistant
- Supports **10 Languages**: Hindi (हिंदी), Khortha (खोरठा), Nagpuri (नागपुरी), Santhali (ᱥᱟᱱᱛᱟᱲᱤ), English, Punjabi, Marathi, Gujarati, Telugu, and Tamil.
- **Text-to-Speech (TTS)** voice support to assist non-literate farmers.

---

## 🛠️ Technology Stack

- **Backend Framework**: Python 3.13 / FastAPI (ASGI)
- **AI Agent Harness**: Google Antigravity SDK (`google.antigravity`)
- **Vision Model**: Google Gemini (`google-generativeai`)
- **Image Processing**: Pillow (PIL)
- **Frontend**: Vanilla HTML5, Modern CSS (Glassmorphism & Responsive Layout), Vanilla JavaScript (Async Fetch, DOM API, Web Speech API)
- **Testing**: `pytest`, `unittest`, FastAPI `TestClient`

---

## 🚀 Quick Start

### 1. Prerequisites
- Python 3.9+ (Python 3.13 recommended)
- `pip` package manager

### 2. Installation & Setup

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/KrishiDrishti-AI.git
cd KrishiDrishti-AI

# Create virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
# (or install setup.py)
pip install -e .
```

### 3. Environment Variables (Optional)
Set your Google Gemini API key for live AI Vision model execution:
```bash
export GEMINI_API_KEY="your-gemini-api-key-here"
```

### 4. Run the Application

```bash
python app.py
```
Open your browser and navigate to:
👉 **`http://localhost:8000`**

---

## 🧪 Running Tests

Run the full automated test suite to verify endpoints, localizers, and pathology functions:

```bash
pytest
```

---

## 📂 Project Structure

```
KrishiDrishti-AI/
├── agri_engine/            # Domain Engines
│   ├── disease_detector.py # Pathology & Gemini Vision Engine
│   ├── crop_recommender.py # Soil & Crop Recommendation Engine
│   ├── weather_advisor.py  # Weather Analytics Engine
│   ├── irrigation_planner.py # Smart Irrigation Calculator
│   ├── mandi_analytics.py  # Mandi Market Price Engine
│   ├── multilingual.py    # 10-Language Matrix & Localization
│   └── disease_data.json   # Disease Pathogen Database
├── google/
│   └── antigravity/        # Google Antigravity Agent Harness SDK
├── static/                 # Web UI Assets
│   ├── index.html          # Responsive Web Interface
│   ├── styles.css          # Modern Glassmorphic CSS Engine
│   ├── app.js              # Interactivity & Multilingual Controller
│   └── samples/            # Pre-packaged Sample Leaf Photos
├── tests/                  # Automated Pytest Suite
│   ├── test_api.py         # REST API Endpoint Tests
│   └── test_sdk_and_agri.py # SDK Policy & Pathology Unit Tests
├── app.py                  # Main FastAPI Server Entrypoint
├── generate_samples.py     # Asset Generator for Sample Leaf Photos
├── setup.py                # Package Installation Setup
├── README.md               # Project Documentation
└── .gitignore              # Git Ignore Rules
```

---

## 🔗 API Endpoints Summary

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/disease/diagnose` | `POST` | Diagnose leaf pathology from uploaded image or sample ID |
| `/api/crop/recommend` | `POST` | Get top crop recommendations based on soil NPK & region |
| `/api/weather` | `GET` | Get 7-day weather forecast & crop alerts |
| `/api/mandi` | `GET` | Get live commodity prices for regional mandis |
| `/api/irrigation` | `POST` | Calculate smart irrigation schedules |
| `/api/chat` | `POST` | Antigravity AI Agent conversational endpoint |
| `/api/translate` | `GET` | Fetch translation dictionary for UI localization |

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for details.

---

<p align="center">Made with ❤️ for Indian Farmers • AAYAM TECHFEST 2026</p>
