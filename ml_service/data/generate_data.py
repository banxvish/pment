"""
PlacePrep AI — Synthetic Data Generator
Generates 4000 realistic student placement records.
"""

import numpy as np
import pandas as pd
import random
import os

random.seed(42)
np.random.seed(42)

# ── Name pools ──────────────────────────────────────────────────────
FIRST_NAMES = [
    "Aarav", "Aditi", "Aditya", "Akash", "Amit", "Ananya", "Anjali", "Arjun",
    "Aryan", "Bhavya", "Chetan", "Deepa", "Diya", "Gaurav", "Harsh", "Ishaan",
    "Isha", "Jatin", "Kavya", "Kiran", "Kriti", "Kunal", "Lakshmi", "Manish",
    "Meera", "Mohit", "Neha", "Nikhil", "Nisha", "Pallavi", "Pooja", "Prachi",
    "Pranav", "Priya", "Rahul", "Rajesh", "Ravi", "Ritika", "Rohit", "Rohan",
    "Sakshi", "Sanjay", "Shreya", "Shivam", "Simran", "Sneha", "Sonal", "Suresh",
    "Swati", "Tanvi", "Tushar", "Varun", "Vidya", "Vikram", "Vinay", "Vivek",
    "Yash", "Zara", "Aakash", "Divya", "Gaurang", "Himani", "Ishan", "Jaya",
    "Kartik", "Lavanya", "Madhav", "Namita", "Om", "Payal", "Preeti", "Rajat",
    "Rekha", "Sahil", "Siddharth", "Tanmay", "Uma", "Vishal", "Yogesh", "Ankita",
]

LAST_NAMES = [
    "Agarwal", "Bansal", "Bhat", "Chauhan", "Chopra", "Das", "Desai", "Dubey",
    "Garg", "Ghosh", "Goyal", "Gupta", "Iyer", "Jain", "Joshi", "Kapoor",
    "Kaur", "Khan", "Kumar", "Malhotra", "Mehta", "Menon", "Mishra", "Mukherjee",
    "Nair", "Nayak", "Pandey", "Patel", "Patil", "Pillai", "Raj", "Rajan",
    "Rao", "Reddy", "Roy", "Saxena", "Shah", "Sharma", "Shukla", "Singh",
    "Sinha", "Soni", "Srivastava", "Thakur", "Tiwari", "Trivedi", "Varma",
    "Verma", "Yadav", "Kulkarni",
]

DEPARTMENTS = ["CSE", "ECE", "MBA", "MECH", "CIVIL"]
DEPT_WEIGHTS = [0.35, 0.25, 0.20, 0.12, 0.08]

DSA_MEAN_BY_DEPT = {"CSE": 68, "ECE": 58, "MBA": 40, "MECH": 45, "CIVIL": 38}
INTERNSHIP_RATE = {"CSE": 0.65, "ECE": 0.55, "MBA": 0.70, "MECH": 0.40, "CIVIL": 0.30}
DEPT_MULTIPLIER = {"CSE": 1.10, "ECE": 1.05, "MBA": 1.00, "MECH": 0.90, "CIVIL": 0.85}
PACKAGE_BONUS = {"CSE": 1.5, "ECE": 0.8, "MBA": 0.0, "MECH": -0.5, "CIVIL": -1.0}


def generate_name():
    return f"{random.choice(FIRST_NAMES)} {random.choice(LAST_NAMES)}"


def clip(val, lo, hi):
    return max(lo, min(hi, val))


def generate_dataset(n=4000):
    records = []

    for i in range(1, n + 1):
        dept = random.choices(DEPARTMENTS, weights=DEPT_WEIGHTS, k=1)[0]
        batch_year = random.choice([2023, 2024, 2025])

        aptitude = clip(np.random.normal(62, 15), 0, 100)
        dsa = clip(np.random.normal(DSA_MEAN_BY_DEPT[dept], 18), 0, 100)
        communication = clip(np.random.normal(65, 14), 0, 100)
        interview = clip(np.random.normal(60, 16), 0, 100)
        resume = clip(np.random.normal(58, 15), 0, 100)
        domain = clip(np.random.normal(55, 17), 0, 100)

        # Backlogs: weighted
        backlogs = random.choices(
            [0, 1, 2, 3, 4], weights=[0.60, 0.20, 0.12, 0.05, 0.03], k=1
        )[0]

        attendance = clip(np.random.normal(78, 12), 50, 100)

        internship_done = random.random() < INTERNSHIP_RATE[dept]

        projects = int(clip(round(np.random.normal(2.5, 1.2)), 0, 5))
        certifications = int(clip(round(np.random.normal(1.8, 1.0)), 0, 4))

        # ── Placement score ──
        placement_score = (
            dsa * 0.25
            + interview * 0.25
            + communication * 0.20
            + aptitude * 0.15
            + resume * 0.10
            + domain * 0.05
        )

        base_prob = placement_score / 100.0

        # Penalties
        if backlogs >= 3:
            base_prob *= 0.5
        elif backlogs == 2:
            base_prob *= 0.7
        elif backlogs == 1:
            base_prob *= 0.85

        if attendance < 60:
            base_prob *= 0.6
        elif attendance < 75:
            base_prob *= 0.85

        # Bonuses
        if internship_done:
            base_prob *= 1.15
        if projects >= 3:
            base_prob *= 1.08
        if certifications >= 2:
            base_prob *= 1.05

        # Department multiplier
        base_prob *= DEPT_MULTIPLIER[dept]

        base_prob = clip(base_prob, 0.05, 0.95)

        placed = 1 if random.random() < base_prob else 0

        # Package
        if placed == 0:
            package_lpa = 0.0
        else:
            pkg_base = 4.0 + (placement_score / 100.0) * 16.0
            pkg_base += np.random.normal(0, 1.5)
            pkg_base += PACKAGE_BONUS[dept]
            package_lpa = round(clip(pkg_base, 3.0, 25.0), 2)

        records.append(
            {
                "student_id": i,
                "name": generate_name(),
                "department": dept,
                "batch_year": batch_year,
                "aptitude_score": round(aptitude, 2),
                "dsa_score": round(dsa, 2),
                "communication_score": round(communication, 2),
                "interview_score": round(interview, 2),
                "resume_score": round(resume, 2),
                "domain_score": round(domain, 2),
                "backlogs": backlogs,
                "attendance_percent": round(attendance, 2),
                "internship_done": internship_done,
                "projects_count": projects,
                "certifications_count": certifications,
                "placed": placed,
                "package_lpa": package_lpa,
            }
        )

    return pd.DataFrame(records)


def main():
    print("=" * 60)
    print("  PlacePrep AI — Data Generator")
    print("=" * 60)

    max_attempts = 10
    for attempt in range(1, max_attempts + 1):
        # Reseed for each attempt after the first
        if attempt > 1:
            seed = 42 + attempt
            random.seed(seed)
            np.random.seed(seed)

        df = generate_dataset(4000)

        placed_rate = df["placed"].mean()
        print(f"\nAttempt {attempt}: Placed rate = {placed_rate:.2%}")

        if 0.50 <= placed_rate <= 0.65:
            break
    else:
        print("Warning: Could not achieve exact 50-65% balance. Proceeding with last attempt.")

    # Save
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out_path = os.path.join(out_dir, "placement_data.csv")
    df.to_csv(out_path, index=False)

    # Summary
    print(f"\n{'─' * 60}")
    print(f"  Records generated : {len(df)}")
    print(f"  Saved to          : {out_path}")
    print(f"{'─' * 60}")
    print(f"\n  CLASS DISTRIBUTION:")
    print(f"    Placed     = {df['placed'].sum()} ({df['placed'].mean():.1%})")
    print(f"    Not Placed = {(df['placed'] == 0).sum()} ({(df['placed'] == 0).mean():.1%})")
    print(f"\n  DEPARTMENT DISTRIBUTION:")
    for dept in DEPARTMENTS:
        ct = (df["department"] == dept).sum()
        print(f"    {dept:6s}: {ct:5d} ({ct / len(df):.1%})")
    print(f"\n  SCORE SUMMARY (mean ± std):")
    score_cols = [
        "aptitude_score", "dsa_score", "communication_score",
        "interview_score", "resume_score", "domain_score",
    ]
    for col in score_cols:
        print(f"    {col:25s}: {df[col].mean():.1f} ± {df[col].std():.1f}")
    print(f"\n  PACKAGE (placed only):")
    placed_df = df[df["placed"] == 1]
    print(f"    Mean : {placed_df['package_lpa'].mean():.2f} LPA")
    print(f"    Min  : {placed_df['package_lpa'].min():.2f} LPA")
    print(f"    Max  : {placed_df['package_lpa'].max():.2f} LPA")
    print(f"\n{'=' * 60}")
    print("  Data generation complete.")
    print(f"{'=' * 60}")


if __name__ == "__main__":
    main()
