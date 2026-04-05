"""
PlacePrep AI — Rule-Based Recommendation Engine
Maps identified gaps to specific, actionable recommendations.
"""


class Recommender:
    """Generates prioritized action items based on gaps and student scores."""

    # ── Recommendation bank ──────────────────────────────────────────
    REC_BANK = {
        "dsa": {
            "category": "Coding",
            "Critical": {
                "action": (
                    "Solve minimum 3 LeetCode Easy problems daily "
                    "focusing on Arrays, Strings, and LinkedLists"
                ),
                "time": "~2 hrs/day",
            },
            "Moderate": {
                "action": (
                    "Practice 2 LeetCode Medium problems daily, "
                    "focus on Trees, Graphs, and Dynamic Programming"
                ),
                "time": "~1.5 hrs/day",
            },
            "Minor": {
                "action": (
                    "Attempt 1 LeetCode Hard problem every 2 days "
                    "and review solutions thoroughly"
                ),
                "time": "~1 hr/day",
            },
        },
        "interview": {
            "category": "Interview",
            "Critical": {
                "action": (
                    "Schedule a mock interview every 2 days. "
                    "Record yourself and review. Focus on confidence "
                    "and structured technical explanations"
                ),
                "time": "~1 hr",
            },
            "Moderate": {
                "action": (
                    "Practice STAR method answers for top 20 "
                    "behavioral questions. Do 1 mock interview per week"
                ),
                "time": "~45 mins",
            },
            "Minor": {
                "action": (
                    "Fine-tune your introduction and "
                    "project explanation. Practice with a peer"
                ),
                "time": "~30 mins",
            },
        },
        "communication": {
            "category": "Communication",
            "Critical": {
                "action": (
                    "Join a daily spoken English practice group. "
                    "Record a 2-minute self-introduction every day "
                    "and track improvement"
                ),
                "time": "~30 mins/day",
            },
            "Moderate": {
                "action": (
                    "Practice group discussion topics daily. "
                    "Read tech news aloud for 15 mins every morning"
                ),
                "time": "~30 mins/day",
            },
            "Minor": {
                "action": (
                    "Work on technical vocabulary. "
                    "Read one technical article daily and "
                    "summarize it in your own words"
                ),
                "time": "~20 mins/day",
            },
        },
        "resume": {
            "category": "Resume",
            "Critical": {
                "action": (
                    "Completely rebuild your resume using an "
                    "ATS-friendly template. Add measurable outcomes "
                    "to every bullet point. Get it reviewed"
                ),
                "time": "~3 hrs one-time",
            },
            "Moderate": {
                "action": (
                    "Add relevant technical keywords from "
                    "3 job descriptions you are targeting. "
                    "Quantify your project achievements"
                ),
                "time": "~1.5 hrs",
            },
            "Minor": {
                "action": (
                    "Add 5 missing technical keywords "
                    "identified in your gap report. "
                    "Proofread for formatting consistency"
                ),
                "time": "~45 mins",
            },
        },
        "aptitude": {
            "category": "Aptitude",
            "Critical": {
                "action": (
                    "Solve 20 aptitude questions daily from "
                    "IndiaBix or PrepInsta. Focus on time and "
                    "work, percentages, and logical reasoning"
                ),
                "time": "~1 hr/day",
            },
            "Moderate": {
                "action": (
                    "Solve 10 mixed aptitude questions daily. "
                    "Time yourself strictly — "
                    "aim for under 90 seconds per question"
                ),
                "time": "~45 mins/day",
            },
            "Minor": {
                "action": (
                    "Take one full mock aptitude test "
                    "per week under timed conditions"
                ),
                "time": "~1 hr/week",
            },
        },
        "domain": {
            "category": "Domain",
            "Critical": {
                "action": (
                    "Revise core subjects of your department "
                    "from NPTEL or standard textbooks. "
                    "Start with fundamentals, not advanced topics"
                ),
                "time": "~2 hrs/day",
            },
            "Moderate": {
                "action": (
                    "Pick your 2 strongest core subjects "
                    "and go deep. Review previous year "
                    "company technical questions"
                ),
                "time": "~1 hr/day",
            },
            "Minor": {
                "action": (
                    "Stay updated with industry trends "
                    "in your domain. Follow relevant "
                    "LinkedIn thought leaders"
                ),
                "time": "~30 mins/day",
            },
        },
    }

    def recommend(self, scores: dict, gaps: list[dict]) -> list[dict]:
        """
        Generate up to 5 prioritized recommendations
        based on gaps and student scores.
        """
        recommendations: list[dict] = []
        priority = 1

        # 1. Backlog recommendation first (highest priority)
        backlogs = scores.get("backlogs", 0)
        if backlogs > 0:
            recommendations.append({
                "priority": priority,
                "action": (
                    f"Clearing your {backlogs} backlog(s) is your absolute "
                    "top priority. Most companies auto-reject candidates "
                    "with backlogs. Create a study schedule and clear "
                    "them this semester"
                ),
                "category": "Academic",
                "estimated_time": "Prioritize immediately",
                "based_on_gap": "Academic Backlogs",
            })
            priority += 1

        # 2. Gap-based recommendations
        for gap in gaps:
            if priority > 5:
                break

            area = gap.get("affected_area", "")
            severity = gap.get("severity", "Minor")

            # Skip non-score-based gaps (already handled or will add below)
            if area in ("academic", "experience"):
                continue

            bank_entry = self.REC_BANK.get(area)
            if not bank_entry:
                continue

            sev_entry = bank_entry.get(severity)
            if not sev_entry:
                continue

            recommendations.append({
                "priority": priority,
                "action": sev_entry["action"],
                "category": bank_entry["category"],
                "estimated_time": sev_entry["time"],
                "based_on_gap": gap["title"],
            })
            priority += 1

        # 3. Internship recommendation
        internship_done = scores.get("internship_done", True)
        projects = scores.get("projects_count", 5)
        if not internship_done and projects < 2 and priority <= 5:
            recommendations.append({
                "priority": priority,
                "action": (
                    "Start building a portfolio project immediately. "
                    "Pick one full-stack project relevant to your department "
                    "and complete it in 3 weeks. "
                    "Apply to internships on Internshala this week"
                ),
                "category": "Experience",
                "estimated_time": "~3 hrs/day",
                "based_on_gap": "No Practical Experience",
            })
            priority += 1

        return recommendations[:5]
