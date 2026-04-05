"""
PlacePrep AI — Model Training Pipeline
Trains Logistic Regression, Random Forest, and XGBoost.
Selects the best model, saves it, and generates reports.
"""

import os
import sys
import warnings
import numpy as np
import pandas as pd
import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)

warnings.filterwarnings("ignore")

# Paths
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ROOT_DIR = os.path.dirname(BASE_DIR)
DATA_PATH = os.path.join(ROOT_DIR, "data", "placement_data.csv")
MODEL_DIR = BASE_DIR
REPORT_DIR = os.path.join(ROOT_DIR, "reports")

FEATURE_COLS = [
    "aptitude_score", "dsa_score", "communication_score",
    "interview_score", "resume_score", "domain_score",
    "backlogs", "attendance_percent", "internship_done",
    "projects_count", "certifications_count", "department_encoded",
]

TARGET = "placed"


def load_data():
    print("Loading data...")
    if not os.path.exists(DATA_PATH):
        print(f"ERROR: {DATA_PATH} not found. Run data/generate_data.py first.")
        sys.exit(1)
    df = pd.read_csv(DATA_PATH)
    print(f"  Loaded {len(df)} records.")
    return df


def preprocess(df):
    print("Preprocessing...")

    # Label encode department
    le_dept = LabelEncoder()
    df["department_encoded"] = le_dept.fit_transform(df["department"])
    label_encoders = {"department": le_dept}

    # Convert bool column
    df["internship_done"] = df["internship_done"].astype(int)

    X = df[FEATURE_COLS].values
    y = df[TARGET].values

    # Scale
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # Split: 70 / 20 / 10
    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X_scaled, y, test_size=0.10, random_state=42, stratify=y
    )
    X_train, X_val, y_train, y_val = train_test_split(
        X_train_val, y_train_val, test_size=0.2222, random_state=42, stratify=y_train_val
    )
    # 0.2222 of 90% ≈ 20% of total

    print(f"  Train : {len(X_train)}")
    print(f"  Val   : {len(X_val)}")
    print(f"  Test  : {len(X_test)}")

    return (X_train, X_val, X_test, y_train, y_val, y_test,
            scaler, label_encoders)


def build_models():
    models = {}

    models["Logistic Regression"] = LogisticRegression(
        max_iter=1000, random_state=42
    )

    models["Random Forest"] = RandomForestClassifier(
        n_estimators=200,
        max_depth=15,
        min_samples_split=5,
        min_samples_leaf=2,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1,
    )

    try:
        from xgboost import XGBClassifier
        models["XGBoost"] = XGBClassifier(
            n_estimators=200,
            max_depth=6,
            learning_rate=0.1,
            subsample=0.8,
            colsample_bytree=0.8,
            use_label_encoder=False,
            eval_metric="logloss",
            random_state=42,
            verbosity=0,
        )
    except ImportError:
        print("  XGBoost not installed — skipping.")

    return models


def evaluate(model, X, y, label=""):
    y_pred = model.predict(X)
    y_proba = model.predict_proba(X)[:, 1]

    acc = accuracy_score(y, y_pred)
    prec = precision_score(y, y_pred, average="macro")
    rec = recall_score(y, y_pred, average="macro")
    f1 = f1_score(y, y_pred, average="macro")
    roc = roc_auc_score(y, y_proba)
    cm = confusion_matrix(y, y_pred)

    print(f"\n  {label}")
    print(f"    Accuracy  : {acc:.4f}")
    print(f"    Precision : {prec:.4f}")
    print(f"    Recall    : {rec:.4f}")
    print(f"    F1 (macro): {f1:.4f}")
    print(f"    ROC-AUC   : {roc:.4f}")
    print(f"    Confusion Matrix:\n      {cm[0]}\n      {cm[1]}")

    return {"accuracy": acc, "precision": prec, "recall": rec,
            "f1": f1, "roc_auc": roc, "cm": cm}


def save_reports(best_name, best_model, best_metrics,
                 X_test, y_test, feature_names):
    os.makedirs(REPORT_DIR, exist_ok=True)

    # ── 1. Classification report ──
    y_pred = best_model.predict(X_test)
    y_proba = best_model.predict_proba(X_test)[:, 1]
    test_acc = accuracy_score(y_test, y_pred)
    test_roc = roc_auc_score(y_test, y_proba)
    report_text = classification_report(
        y_test, y_pred, target_names=["Not Placed", "Placed"]
    )

    report_path = os.path.join(REPORT_DIR, "classification_report.txt")
    with open(report_path, "w") as f:
        f.write("=" * 60 + "\n")
        f.write("  PlacePrep AI — Classification Report\n")
        f.write(f"  Generated: {datetime.now().isoformat()}\n")
        f.write("=" * 60 + "\n\n")
        f.write(f"Best Model      : {best_name}\n")
        f.write(f"Validation Acc  : {best_metrics['accuracy']:.4f}\n")
        f.write(f"Validation F1   : {best_metrics['f1']:.4f}\n")
        f.write(f"Validation AUC  : {best_metrics['roc_auc']:.4f}\n\n")
        f.write("-" * 60 + "\n")
        f.write("  TEST SET PERFORMANCE\n")
        f.write("-" * 60 + "\n\n")
        f.write(f"Test Accuracy   : {test_acc:.4f}\n")
        f.write(f"Test ROC-AUC    : {test_roc:.4f}\n\n")
        f.write(report_text)
        f.write("\n")
    print(f"  Saved: {report_path}")

    # ── 2. Feature importance ──
    if hasattr(best_model, "feature_importances_"):
        importances = best_model.feature_importances_
    else:
        importances = np.abs(best_model.coef_[0])

    sorted_idx = np.argsort(importances)
    fig, ax = plt.subplots(figsize=(10, 6))
    ax.barh(
        [feature_names[i] for i in sorted_idx],
        importances[sorted_idx],
        color="#2563EB",
    )
    ax.set_xlabel("Importance")
    ax.set_title("Feature Importance — PlacePrep AI Model", fontsize=14, fontweight="bold")
    plt.tight_layout()
    fi_path = os.path.join(REPORT_DIR, "feature_importance.png")
    fig.savefig(fi_path, dpi=150, facecolor="white")
    plt.close()
    print(f"  Saved: {fi_path}")

    # ── 3. Confusion matrix ──
    cm = confusion_matrix(y_test, y_pred)
    fig, ax = plt.subplots(figsize=(6, 5))
    sns.heatmap(
        cm, annot=True, fmt="d", cmap="Blues",
        xticklabels=["Not Placed", "Placed"],
        yticklabels=["Not Placed", "Placed"],
        ax=ax,
    )
    ax.set_ylabel("Actual")
    ax.set_xlabel("Predicted")
    ax.set_title("Confusion Matrix — Test Set", fontsize=13, fontweight="bold")
    plt.tight_layout()
    cm_path = os.path.join(REPORT_DIR, "confusion_matrix.png")
    fig.savefig(cm_path, dpi=150, facecolor="white")
    plt.close()
    print(f"  Saved: {cm_path}")

    return test_acc


def main():
    print("=" * 60)
    print("  PlacePrep AI — Model Training Pipeline")
    print("=" * 60)

    df = load_data()
    (X_train, X_val, X_test, y_train, y_val, y_test,
     scaler, label_encoders) = preprocess(df)

    models = build_models()

    # ── Train & evaluate ──
    print("\n" + "─" * 60)
    print("  TRAINING & VALIDATION RESULTS")
    print("─" * 60)

    results = {}
    trained_models = {}
    for name, model in models.items():
        print(f"\n  Training {name}...")
        model.fit(X_train, y_train)
        trained_models[name] = model
        results[name] = evaluate(model, X_val, y_val, label=f"{name} (Validation)")

    # ── Select best ──
    best_name = max(
        results,
        key=lambda k: results[k]["f1"] * 0.5 + results[k]["roc_auc"] * 0.5,
    )
    best_model = trained_models[best_name]
    best_metrics = results[best_name]

    print(f"\n{'═' * 60}")
    print(f"  BEST MODEL: {best_name}")
    print(f"    F1={best_metrics['f1']:.4f}  ROC-AUC={best_metrics['roc_auc']:.4f}")
    print(f"{'═' * 60}")

    # ── Save model artifacts ──
    print("\nSaving model artifacts...")
    os.makedirs(MODEL_DIR, exist_ok=True)
    joblib.dump(best_model, os.path.join(MODEL_DIR, "model.pkl"))
    joblib.dump(scaler, os.path.join(MODEL_DIR, "scaler.pkl"))
    joblib.dump(label_encoders, os.path.join(MODEL_DIR, "label_encoders.pkl"))
    print("  Saved: model.pkl, scaler.pkl, label_encoders.pkl")

    # ── Generate reports ──
    print("\nGenerating reports...")
    test_acc = save_reports(
        best_name, best_model, best_metrics,
        X_test, y_test, FEATURE_COLS,
    )

    print(f"\n{'═' * 60}")
    print(f"  FINAL TEST ACCURACY: {test_acc:.4f}")
    print(f"  Selected model: {best_name}")
    print(f"  Reason: Best combined F1 + ROC-AUC on validation set")
    print(f"{'═' * 60}")
    print("  Training pipeline complete.\n")


if __name__ == "__main__":
    main()
