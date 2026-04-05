"""
PlacePrep AI — Predictor
Loads the trained model, scaler, and encoders, then runs inference.
"""

import os
import numpy as np
import joblib


class Predictor:
    """Loads saved ML artifacts and predicts placement outcomes."""

    FEATURE_ORDER = [
        "aptitude_score", "dsa_score", "communication_score",
        "interview_score", "resume_score", "domain_score",
        "backlogs", "attendance_percent", "internship_done",
        "projects_count", "certifications_count", "department_encoded",
    ]

    def __init__(self):
        model_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "models")

        model_path = os.path.join(model_dir, "model.pkl")
        scaler_path = os.path.join(model_dir, "scaler.pkl")
        encoder_path = os.path.join(model_dir, "label_encoders.pkl")

        for path, label in [
            (model_path, "model.pkl"),
            (scaler_path, "scaler.pkl"),
            (encoder_path, "label_encoders.pkl"),
        ]:
            if not os.path.exists(path):
                raise FileNotFoundError(
                    f"{label} not found at {path}. "
                    "Run models/train_model.py first."
                )

        self.model = joblib.load(model_path)
        self.scaler = joblib.load(scaler_path)
        self.label_encoders = joblib.load(encoder_path)
        self.model_name = type(self.model).__name__

    def predict(self, input_data: dict) -> dict:
        """
        Run inference on a single student profile.

        Parameters
        ----------
        input_data : dict
            Must contain all score fields plus 'department' (string).

        Returns
        -------
        dict with prediction, probability, readiness, and confidence.
        """
        # Encode department
        dept = input_data.get("department", "CSE")
        le = self.label_encoders["department"]
        try:
            dept_encoded = le.transform([dept])[0]
        except ValueError:
            # Unknown department — default to most common
            dept_encoded = le.transform(["CSE"])[0]

        # Build feature vector
        features = np.array([[
            float(input_data.get("aptitude_score", 0)),
            float(input_data.get("dsa_score", 0)),
            float(input_data.get("communication_score", 0)),
            float(input_data.get("interview_score", 0)),
            float(input_data.get("resume_score", 0)),
            float(input_data.get("domain_score", 0)),
            int(input_data.get("backlogs", 0)),
            float(input_data.get("attendance_percent", 0)),
            int(bool(input_data.get("internship_done", False))),
            int(input_data.get("projects_count", 0)),
            int(input_data.get("certifications_count", 0)),
            dept_encoded,
        ]])

        # Scale
        features_scaled = self.scaler.transform(features)

        # Predict
        placed = int(self.model.predict(features_scaled)[0])
        probabilities = self.model.predict_proba(features_scaled)[0]
        placement_prob = float(probabilities[1])  # P(placed=1)

        # Readiness score (same formula as data generation)
        readiness_score = (
            float(input_data.get("dsa_score", 0)) * 0.25
            + float(input_data.get("interview_score", 0)) * 0.25
            + float(input_data.get("communication_score", 0)) * 0.20
            + float(input_data.get("aptitude_score", 0)) * 0.15
            + float(input_data.get("resume_score", 0)) * 0.10
            + float(input_data.get("domain_score", 0)) * 0.05
        )

        # Category
        if readiness_score < 40:
            category = "Not Ready"
        elif readiness_score < 65:
            category = "Developing"
        elif readiness_score < 80:
            category = "Ready"
        else:
            category = "Highly Ready"

        # Confidence
        if placement_prob > 0.75 or placement_prob < 0.25:
            confidence = "High"
        else:
            confidence = "Medium"

        return {
            "placed_prediction": placed,
            "placement_probability": round(placement_prob * 100, 1),
            "readiness_score": round(readiness_score, 1),
            "readiness_category": category,
            "confidence": confidence,
        }
