# PlacePrep AI — End-to-End Codebase Master Documentation

This document serves as the absolute technical ground-truth for the **PlacePrep AI** platform. It outlines the architectural decisions, data flows, and active methodologies utilized across all three operational microservices.

---

## 1. High-Level Architecture

The platform operates utilizing a 3-tier decoupled microservice pattern:

1. **Vite Frontend (Port 8080):** Serves the UI dashboard and orchestrates token-based authentication schemas (`localStorage`) connected through a unified `axios` interceptor structure.
2. **Node.js Express Backend (Port 5000):** Connects to a robust PostgreSQL relational database to manage roles, authorizations, cache deployments, and scores execution.
3. **Python Flask ML Service (Port 5001):** Solely responsible for statistical ML execution. Consumes live score payloads mapped from Node to execute RandomForest predict algorithms and deterministic recursive Gap Analyses.

---

## 2. Core Functional Modules (The Complete Student Journey)

The frontend system has eradicated static data payloads and now relies entirely on seamless API-database roundtrips.

### A. Authentication & Routing Firewall (`/auth`)
* The application features unified conditional rendering for Registration & Login.
* Passing validation immediately triggers a PostgreSQL user creation mapping payload and resolves a JWT signature.
* React Router utilizes a specialized `<ProtectedRoute>` wrapper that explicitly validates both the existence of token logic AND strict `student` vs `tpo` boundaries before displaying dashboards.

### B. Skill Assessments (`/student/tests`)
* **Logic:** Students take randomized 5-question multi-faceted technical tests. 
* **Backend Hook:** Fires `POST /api/student/scores` (type `dsa` or `aptitude`).
* **SQL Mutability:** Updates the raw student profile metrics, pushes exactly one node to `weekly_trend`, recalculates overarching Placement Readiness mathematically, and executes `invalidateCache()`.
* **AI Reaction:** Immediately fires a sync command to `/api/ai/analyze` dynamically regenerating the gap map.

### C. Mock Interviews (`/student/mock-interview`)
* **Logic:** Analyzes complex text-area answers based on character density and technical phrase inclusion.
* **Backend Hook:** Fires `POST /student/scores` utilizing the `interview` type enumerator.
* Maintains identical cache and ML propagation reactions.

### D. Resume ATS Scanner (`/student/resume`)
* **Logic:** Leverages regex and keyword mapping structures across massive text walls predicting ATS failure thresholds. Resolves a deterministic score out of 100 heavily influencing total readiness.
* **Backend Hook:** Modifies the DB structure with the `resume` payload.

---

## 3. The Artificial Intelligence Engine

At the core of PlacePrep AI sits the Flask endpoint ecosystem.

### Endpoints Supported
* `GET /health` : Used heavily by the Node environment to dynamically block analysis attempts if the ML box natively fails, gracefully defaulting to cached records to prevent application crashes.
* `POST /predict` : The core workhorse.

### Prediction Strategy
The prediction system blends two forms of analytical inference:
1. **RandomForest Inference:** A `.pkl` scaler and ensemble generator tuned explicitly to a realistic ~65-70% accuracy. This evaluates historical correlation vectors (like tracking DSA scores vs eventual placement outputs) to map probability.
2. **Deterministic Rules-Engine (GapAnalyzer.py):** Directly scans for explicit disqualifying phenomena like `backlogs >= 1` or `attendance_percent < 75`, ignoring raw standard deviation calculations and slapping immediate `Critical` threat flags on the student action plan.

---

## 4. Operational Failure Engineering

If a microservice drops, the system protects itself:
* **UI Network Outages:** Built-in Axios interceptors will physically log `ERR_NETWORK` out to the DOM globally via Sonner Toasts and execute a **1-time autonomous background retry wait loop** before giving up gracefully.
* **401 Cascades:** Malformed local storage tokens automatically obliterate themselves and push the viewport back to `/auth` ensuring infinite-redirect loops never occur.
* **24-Hour Cache TTLS:** `b1/services/cacheService.js` actively memorizes massive Python ML responses linked against `Student.ID`. If a student reloads the page 40 times, Node.js never tells Python, sparing server processing power.

---

## 5. Security Protocols Implemented
- **Helmet:** HTTP header lockdown to prevent sniffing.
- **Bcrypt:** Iterative salting protocol explicitly implemented prior to POST transactions resolving in PostgreSQL.
- **Pagination Constraints:** `tpoController.js` forces a strict `?limit=10, ?page=1` cap resolving enormous query locks against the student ecosystem data tables.

## Developer Universal Next-Steps
If handing this repository over to a new team member, they should execute `npm test` inside the backend tier before writing any new code logic. The test suite guarantees standard API behavioral standards persist.
