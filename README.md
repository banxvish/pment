# PlacePrep AI

**PlacePrep AI** is an advanced, production-grade 3-tier microservice architecture designed to streamline, predict, and elevate university placement readiness. By bridging robust assessments, comprehensive mock interviews, and ATS resume analytics into a predictive Artificial Intelligence pipeline, PlacePrep provides real-time guidance directly tailored to each student's unique skillset gaps.

![UI Sneak Peek](https://img.shields.io/badge/UI-Vite_React-blue) ![Backend Tech](https://img.shields.io/badge/Backend-Node_Express-green) ![ML Tech](https://img.shields.io/badge/ML-Python_Flask-yellow) ![Database](https://img.shields.io/badge/DB-PostgreSQL-blue)

---

## 🌟 Key Features

1. **AI-Driven Placement Prediction**
   A dedicated Python Flask Microservice running Scikit-Learn models. It analyzes historic placement parameters against your live scores to predict your probability of passing technical screenings, dynamically categorizing readiness.
   
2. **Intelligent Gap Analysis**
   A rule-based and predictive inference engine that directly scans student profiles for missing capabilities (e.g., poor DSA foundations, active academic backlogs, short ATS keyword density) and builds tailored *"Action Plans"*.
   
3. **Protected TPO Analytics Dashboard**
   Role-based authorization limits access so Training & Placement Officers (TPOs) can see bird's-eye analytical breakdowns of entire academic cohorts, exporting high-risk students instantly to CSV.

4. **Multi-Domain Assessment Modules**
   * **Skill Quizzes:** 5-question logic/algorithm tests dynamically mapped to candidate scoring profiles.
   * **Resumes:** Real-time text parsing checking for industry-standard keyword mappings.
   * **Mock Interviews:** NLP-guided grading algorithms targeting vocabulary scope and density logic.

---

## 🏗️ Architecture Stack

- **Frontend (`/f1`)**: React 18, Vite, Tailwind CSS, Recharts (Charts), React Router (Protections), and Axios (API Handling).
- **Backend (`/b1`)**: Node.js, Express, PostgreSQL, JWT, Bcrypt. Fully abstracted controllers logic enforcing caching and SQL transaction safety.
- **Machine Learning (`/ml_service`)**: RESTful Python Flask API, Pandas, Scikit-Learn (RandomForest). Includes robust endpoint testing and deterministic logic validation.

---

## 🚀 Quick Start Guide

**1. Clone & Prepare Database**
```bash
# Start your local PostgreSQL server and create the database
psql -U postgres -c "CREATE DATABASE placeprep;"
```

**2. Launch the Backend API (`b1`)**
```bash
cd b1
npm install
# Ensure .env is set safely with DATABASE_URL
node seed_dev.js    # Seeds the Database with sample TPO and Student
npm run dev         # Starts on http://localhost:5000
```

**3. Launch the AI Microservice (`ml_service`)**
```bash
cd ml_service
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
python app.py       # Starts on http://localhost:5001
```

**4. Launch the Dashboard UI (`f1`)**
```bash
cd f1
npm install
npm run dev         # Starts on http://localhost:8080
```

---

## 🧪 Comprehensive QA Testing

The platform adheres to a massive automated verification schema tested across `Jest` and `Pytest`:
- `npm test` inside the backend securely creates a lightweight `placeprep_test` database and hits endpoints dynamically to verify JWT authorization cascades and Cache invalidations.
- `np run test:perf` utilizes `autocannon` to test concurrent AI latency handling.
- `pytest` hits the ML prediction pipeline resolving Gap severity bounds.

---

*Engineered for University Excellence.*
