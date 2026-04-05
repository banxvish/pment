"""
PlacePrep AI — Flask REST API
Entry point exposing prediction, gap analysis, and recommendation endpoints.
"""

import os
from datetime import datetime
from collections import Counter

from flask import Flask, request, jsonify
from flask_cors import CORS

from predictor import Predictor
from gap_analyzer import GapAnalyzer
from recommender import Recommender

app = Flask(__name__)
CORS(app)

# ── Initialise components ────────────────────────────────────────────
predictor = Predictor()
gap_analyzer = GapAnalyzer()
recommender = Recommender()

# ── Validation helpers ───────────────────────────────────────────────
REQUIRED_FIELDS = [
    "aptitude_score", "dsa_score", "communication_score",
    "interview_score", "resume_score", "domain_score",
    "backlogs", "attendance_percent", "internship_done",
    "projects_count", "certifications_count", "department",
]

SCORE_FIELDS = [
    "aptitude_score", "dsa_score", "communication_score",
    "interview_score", "resume_score", "domain_score",
    "attendance_percent",
]


def validate_student(data: dict) -> str | None:
    """Return an error message string, or None if valid."""
    for field in REQUIRED_FIELDS:
        if field not in data:
            return f"Missing field: {field}"

    for field in SCORE_FIELDS:
        val = data[field]
        try:
            val = float(val)
        except (ValueError, TypeError):
            return f"Invalid value for {field}"
        if val < 0 or val > 100:
            return f"Score out of range: {field} (must be 0-100)"

    backlogs = data.get("backlogs", 0)
    try:
        backlogs = int(backlogs)
    except (ValueError, TypeError):
        return "Invalid value for backlogs"
    if backlogs < 0:
        return "backlogs must be >= 0"

    return None


def run_full_pipeline(data: dict) -> dict:
    """Run predict → gaps → recommendations and return combined result."""
    prediction = predictor.predict(data)
    gaps = gap_analyzer.analyze(data)
    recommendations = recommender.recommend(data, gaps)
    return {
        "prediction": prediction,
        "gaps": gaps,
        "recommendations": recommendations,
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }


# ── Endpoints ────────────────────────────────────────────────────────

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "model_loaded": True,
        "timestamp": datetime.utcnow().isoformat() + "Z",
    })


@app.route("/model/info", methods=["GET"])
def model_info():
    model_path = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "models", "model.pkl"
    )
    last_trained = None
    if os.path.exists(model_path):
        ts = os.path.getmtime(model_path)
        last_trained = datetime.fromtimestamp(ts).isoformat()

    # Try to read accuracy from report
    accuracy = None
    report_path = os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "reports", "classification_report.txt"
    )
    if os.path.exists(report_path):
        with open(report_path, "r") as f:
            for line in f:
                if "Test Accuracy" in line:
                    try:
                        accuracy = float(line.split(":")[1].strip())
                    except (ValueError, IndexError):
                        pass

    return jsonify({
        "model_type": predictor.model_name,
        "features": predictor.FEATURE_ORDER,
        "training_samples": 4000,
        "accuracy": accuracy,
        "last_trained": last_trained,
    })


@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json(force=True)
        err = validate_student(data)
        if err:
            return jsonify({"success": False, "error": err}), 400

        result = run_full_pipeline(data)
        return jsonify({"success": True, "data": result})

    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Prediction failed",
            "detail": str(e),
        }), 500


@app.route("/predict/batch", methods=["POST"])
def predict_batch():
    try:
        payload = request.get_json(force=True)
        students = payload.get("students", [])

        if not students:
            return jsonify({"success": False, "error": "No students provided"}), 400
        if len(students) > 200:
            return jsonify({
                "success": False,
                "error": "Maximum 200 students per batch request",
            }), 400

        results = []
        all_gaps = []

        for idx, student in enumerate(students):
            err = validate_student(student)
            if err:
                return jsonify({
                    "success": False,
                    "error": f"Student #{idx + 1}: {err}",
                }), 400

            result = run_full_pipeline(student)
            result["student_id"] = student.get("student_id", idx + 1)
            results.append(result)
            all_gaps.extend([g["title"] for g in result["gaps"]])

        # Build batch summary
        predictions = [r["prediction"] for r in results]
        placed_count = sum(1 for p in predictions if p["placed_prediction"] == 1)
        avg_readiness = sum(
            p["readiness_score"] for p in predictions
        ) / len(predictions)

        categories = [p["readiness_category"] for p in predictions]
        ready_count = sum(1 for c in categories if c in ("Ready", "Highly Ready"))
        developing_count = sum(1 for c in categories if c == "Developing")
        at_risk_count = sum(1 for c in categories if c == "Not Ready")

        gap_counter = Counter(all_gaps)
        common_gaps = [g for g, _ in gap_counter.most_common(3)]

        batch_summary = {
            "total": len(students),
            "placed_count": placed_count,
            "not_placed_count": len(students) - placed_count,
            "average_readiness": round(avg_readiness, 1),
            "ready_count": ready_count,
            "developing_count": developing_count,
            "at_risk_count": at_risk_count,
            "common_gaps": common_gaps,
        }

        return jsonify({
            "success": True,
            "batch_summary": batch_summary,
            "results": results,
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Batch prediction failed",
            "detail": str(e),
        }), 500


@app.route("/gaps/analyze", methods=["POST"])
def analyze_gaps():
    try:
        data = request.get_json(force=True)
        gaps = gap_analyzer.analyze(data)
        return jsonify({"success": True, "gaps": gaps})
    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Gap analysis failed",
            "detail": str(e),
        }), 500


@app.route("/recommendations", methods=["POST"])
def get_recommendations():
    try:
        payload = request.get_json(force=True)
        scores = payload.get("scores", {})
        gaps = payload.get("gaps", [])
        recommendations = recommender.recommend(scores, gaps)
        return jsonify({"success": True, "recommendations": recommendations})
    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Recommendation generation failed",
            "detail": str(e),
        }), 500


# ── Main ─────────────────────────────────────────────────────────────
if __name__ == "__main__":
    print("=" * 60)
    print("  PlacePrep AI — ML Service")
    print("=" * 60)
    print(f"\n  Model loaded: {predictor.model_name}")
    print(f"\n  Endpoints:")
    print(f"    GET  /health           — Health check")
    print(f"    GET  /model/info       — Model metadata")
    print(f"    POST /predict          — Single student prediction")
    print(f"    POST /predict/batch    — Batch prediction (max 200)")
    print(f"    POST /gaps/analyze     — Gap analysis only")
    print(f"    POST /recommendations  — Recommendations only")
    print(f"\n  Starting on port 5001...")
    print("=" * 60)

    app.run(host="0.0.0.0", port=5001, debug=False)
