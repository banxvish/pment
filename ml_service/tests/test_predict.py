import pytest
from app import app

@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client

def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json["status"] == "ok"

def test_predict_valid_input(client):
    payload = {
        "aptitude_score": 80, "dsa_score": 85, "communication_score": 70,
        "interview_score": 75, "resume_score": 80, "domain_score": 90,
        "backlogs": 0, "attendance_percent": 90, "internship_done": True,
        "projects_count": 3, "certifications_count": 2, "department": "CSE"
    }
    response = client.post("/predict", json=payload)
    if response.status_code != 200:
        print(response.json)
    assert response.status_code == 200
    assert response.json["success"] is True
    assert "prediction" in response.json["data"]

def test_predict_missing_field(client):
    payload = {"aptitude_score": 80} # Missing all other fields
    response = client.post("/predict", json=payload)
    assert response.status_code == 400
    assert "Missing field" in response.json["error"]
