from gap_analyzer import GapAnalyzer

def test_dsa_critical_gap():
    analyzer = GapAnalyzer()
    gaps = analyzer.analyze({ "dsa_score": 30, "backlogs": 0 })
    
    assert len(gaps) > 0
    dsa_gaps = [g for g in gaps if g["affected_area"] == "dsa"]
    assert len(dsa_gaps) == 1
    assert dsa_gaps[0]["severity"] == "Critical"

def test_academic_backlog_flag():
    analyzer = GapAnalyzer()
    gaps = analyzer.analyze({ 
        "dsa_score": 90, "aptitude_score": 90, "communication_score": 90,
        "interview_score": 90, "resume_score": 90, "domain_score": 90,
        "backlogs": 2 
    })
    
    backlog_gaps = [g for g in gaps if g["affected_area"] == "academic"]
    assert len(backlog_gaps) == 1
    assert backlog_gaps[0]["severity"] == "Critical"
