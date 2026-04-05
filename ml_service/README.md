# PlacePrep AI — Machine Learning Service

A production-grade ML backend for a university placement prediction system. Includes synthetic data generation, model training (Logistic Regression, Random Forest, XGBoost comparison), and a Flask REST API serving predictions, gap analysis, and personalised recommendations.

---

## 📁 Project Structure

```
ml_service/
├── data/
│   ├── generate_data.py           # Synthetic data generator (4000 records)
│   └── placement_data.csv         # Generated dataset
├── models/
│   ├── train_model.py             # Full training pipeline (3-model comparison)
│   ├── model.pkl                  # Best saved model
│   ├── scaler.pkl                 # StandardScaler
│   └── label_encoders.pkl         # LabelEncoders
├── reports/
│   ├── classification_report.txt  # Full classification metrics
│   ├── feature_importance.png     # Feature importance chart
│   └── confusion_matrix.png       # Confusion matrix heatmap
├── app.py                         # Flask REST API
├── predictor.py                   # Prediction inference logic
├── gap_analyzer.py                # Rule-based skill gap analysis
├── recommender.py                 # Rule-based recommendation engine
├── requirements.txt
└── README.md
```

---

## 🚀 Setup & Installation

```bash
# Navigate to the ml_service directory
cd ml_service

# Create a virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install all dependencies
pip install -r requirements.txt
```

---

## ⚡ Usage — Step by Step

### 1. Generate Synthetic Data

```bash
python data/generate_data.py
```

This generates `data/placement_data.csv` with 4000 student records having realistic distributions across departments, scores, and placement outcomes (target: 50–65% placement rate).

### 2. Train the Model

```bash
python models/train_model.py
```

This will:
- Load the generated data
- Train Logistic Regression, Random Forest, and XGBoost
- Compare F1-Score and ROC-AUC on a validation set
- Save the best model to `models/model.pkl`
- Generate reports in the `reports/` directory

**Expected accuracy range:** 78–88% (varies slightly with random seed).

### 3. Run the Flask API

```bash
python app.py
```

Server starts on **http://localhost:5001**.

---

## 📡 API Endpoints

### `GET /health`
Health check.
```json
{ "status": "ok", "model_loaded": true, "timestamp": "..." }
```

### `GET /model/info`
Returns model metadata (type, features, accuracy, training timestamp).

### `POST /predict`
Full prediction pipeline for one student.

**Request:**
```json
{
  "aptitude_score": 68,
  "dsa_score": 52,
  "communication_score": 70,
  "interview_score": 74,
  "resume_score": 61,
  "domain_score": 55,
  "backlogs": 0,
  "attendance_percent": 82,
  "internship_done": true,
  "projects_count": 2,
  "certifications_count": 1,
  "department": "CSE"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "prediction": {
      "placed_prediction": 1,
      "placement_probability": 72.4,
      "readiness_score": 65.1,
      "readiness_category": "Ready",
      "confidence": "Medium"
    },
    "gaps": [
      {
        "title": "DSA & Problem Solving",
        "severity": "Moderate",
        "explanation": "...",
        "affected_area": "dsa"
      }
    ],
    "recommendations": [
      {
        "priority": 1,
        "action": "...",
        "category": "Coding",
        "estimated_time": "~1.5 hrs/day",
        "based_on_gap": "DSA & Problem Solving"
      }
    ],
    "generated_at": "2026-04-05T08:30:00Z"
  }
}
```

### `POST /predict/batch`
Batch prediction for up to 200 students (TPO use).

**Request:**
```json
{ "students": [ { ... }, { ... } ] }
```

**Response includes:**
- `batch_summary` with totals, averages, and top 3 common gaps
- `results` array with per-student predictions

### `POST /gaps/analyze`
Gap analysis only (no ML prediction). Same request body as `/predict`.

### `POST /recommendations`
Recommendations only.
```json
{
  "scores": { "aptitude_score": 68, ... },
  "gaps": [ { "title": "...", "severity": "...", "affected_area": "..." } ]
}
```

---

## 🔧 Error Handling

| Status | Condition                  | Response                                |
|--------|----------------------------|-----------------------------------------|
| 400    | Missing required field     | `{ "error": "Missing field: ..." }`     |
| 400    | Score out of range         | `{ "error": "Score out of range: ..." }`|
| 500    | Model or internal error    | `{ "error": "Prediction failed", ... }` |

---

## 📊 Model Details

- **Training data:** 4000 synthetic student records
- **Models compared:** Logistic Regression, Random Forest, XGBoost
- **Selection criteria:** Best combined F1-Score + ROC-AUC
- **Features used:** 12 (6 scores + backlogs + attendance + internship + projects + certifications + department)
