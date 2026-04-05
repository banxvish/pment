"""
PlacePrep AI — Rule-Based Gap Analyzer
Deterministic skill gap analysis — no ML, no API calls.
"""


class GapAnalyzer:
    """Analyzes student scores and returns up to 5 prioritized skill gaps."""

    # Severity thresholds
    CRITICAL = 45
    MODERATE = 62
    MINOR = 72

    # ── Gap definition bank ──────────────────────────────────────────
    GAP_BANK = {
        "dsa_score": {
            "title": "DSA & Problem Solving",
            "area": "dsa",
            "Critical": (
                "Severe lack of coding practice detected. "
                "Less than 45% proficiency in data structures and algorithms "
                "will disqualify you from most tech company screenings."
            ),
            "Moderate": (
                "DSA skills are developing but below industry benchmark. "
                "Focus on trees, graphs, and DP problems."
            ),
            "Minor": (
                "DSA is decent but needs sharpening. "
                "Target advanced topics like segment trees and graph algorithms."
            ),
        },
        "interview_score": {
            "title": "Interview Performance",
            "area": "interview",
            "Critical": (
                "Mock interview scores indicate serious gaps in presentation, "
                "confidence, or technical communication. "
                "Immediate practice sessions required."
            ),
            "Moderate": (
                "Interview skills need consistent practice. "
                "Work on structured answers using STAR method."
            ),
            "Minor": (
                "Interview performance is good but inconsistent. "
                "Focus on behavioral question preparation."
            ),
        },
        "communication_score": {
            "title": "Communication Skills",
            "area": "communication",
            "Critical": (
                "Communication score is critically low. "
                "This affects both HR and technical rounds significantly."
            ),
            "Moderate": (
                "Communication needs structured improvement. "
                "Practice group discussions and mock HR rounds."
            ),
            "Minor": (
                "Communication is adequate. "
                "Work on articulation and technical vocabulary."
            ),
        },
        "aptitude_score": {
            "title": "Aptitude & Reasoning",
            "area": "aptitude",
            "Critical": (
                "Aptitude score will fail most company screening tests. "
                "Daily practice on quantitative and logical reasoning is urgent."
            ),
            "Moderate": (
                "Aptitude needs more practice especially "
                "in time management during tests."
            ),
            "Minor": (
                "Aptitude is near benchmark. Focus on speed improvement."
            ),
        },
        "resume_score": {
            "title": "Resume & ATS Optimization",
            "area": "resume",
            "Critical": (
                "Resume score is very low. Your resume likely gets rejected "
                "by ATS systems before a human ever reads it."
            ),
            "Moderate": (
                "Resume needs significant keyword optimization "
                "and better project descriptions."
            ),
            "Minor": (
                "Resume is decent but missing key technical keywords "
                "for your target roles."
            ),
        },
        "domain_score": {
            "title": "Domain Knowledge",
            "area": "domain",
            "Critical": (
                "Domain knowledge is critically weak. "
                "Cannot clear technical rounds without core subject mastery."
            ),
            "Moderate": (
                "Domain knowledge needs focused revision "
                "on core concepts of your department."
            ),
            "Minor": (
                "Domain knowledge is adequate. "
                "Deepen expertise in 1-2 specialization areas."
            ),
        },
    }

    SEVERITY_ORDER = {"Critical": 0, "Moderate": 1, "Minor": 2}

    def _classify_severity(self, score: float) -> str | None:
        if score < self.CRITICAL:
            return "Critical"
        elif score < self.MODERATE:
            return "Moderate"
        elif score < self.MINOR:
            return "Minor"
        return None  # No gap

    def analyze(self, scores: dict) -> list[dict]:
        """
        Analyze student scores and return up to 5 gaps
        sorted by severity (Critical → Moderate → Minor).
        """
        gaps: list[dict] = []

        # 1. Score-based gaps
        for key, bank_entry in self.GAP_BANK.items():
            value = scores.get(key, 0)
            severity = self._classify_severity(value)
            if severity:
                gaps.append({
                    "title": bank_entry["title"],
                    "severity": severity,
                    "explanation": bank_entry[severity],
                    "affected_area": bank_entry["area"],
                })

        # Sort by severity
        gaps.sort(key=lambda g: self.SEVERITY_ORDER.get(g["severity"], 99))

        # 2. Backlog flag
        backlogs = scores.get("backlogs", 0)
        if backlogs > 0:
            severity = "Critical" if backlogs >= 2 else "Moderate"
            gaps.append({
                "title": "Academic Backlogs",
                "severity": severity,
                "explanation": (
                    f"You have {backlogs} active backlog(s). "
                    "Most companies have strict no-backlog policies. "
                    "Clearing these is your highest priority."
                ),
                "affected_area": "academic",
            })

        # 3. Attendance flag
        attendance = scores.get("attendance_percent", 100)
        if attendance < 75:
            severity = "Critical" if attendance < 60 else "Moderate"
            gaps.append({
                "title": "Low Attendance",
                "severity": severity,
                "explanation": (
                    f"Attendance at {attendance:.1f}% is below the minimum "
                    "threshold required by most placement drives."
                ),
                "affected_area": "academic",
            })

        # 4. Internship flag
        internship_done = scores.get("internship_done", True)
        projects = scores.get("projects_count", 5)
        if not internship_done and projects < 2:
            gaps.append({
                "title": "No Practical Experience",
                "severity": "Moderate",
                "explanation": (
                    "No internship and fewer than 2 projects significantly "
                    "weakens your profile. Start a project or apply for "
                    "internships immediately."
                ),
                "affected_area": "experience",
            })

        # Re-sort everything, then cap at 5
        gaps.sort(key=lambda g: self.SEVERITY_ORDER.get(g["severity"], 99))
        return gaps[:5]
