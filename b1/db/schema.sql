-- ============================================================
--  PlacePrep AI — PostgreSQL Schema
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'student'
    CHECK (role IN ('student', 'tpo', 'admin')),
  university VARCHAR(150) DEFAULT 'PlacePrep University',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  user_id INT UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  roll_no VARCHAR(50) UNIQUE NOT NULL,
  department VARCHAR(50) NOT NULL
    CHECK (department IN ('CSE','ECE','MBA','MECH','CIVIL')),
  batch_year VARCHAR(10) NOT NULL,
  aptitude_score FLOAT DEFAULT 0 CHECK (aptitude_score BETWEEN 0 AND 100),
  dsa_score FLOAT DEFAULT 0 CHECK (dsa_score BETWEEN 0 AND 100),
  communication_score FLOAT DEFAULT 0
    CHECK (communication_score BETWEEN 0 AND 100),
  interview_score FLOAT DEFAULT 0 CHECK (interview_score BETWEEN 0 AND 100),
  resume_score FLOAT DEFAULT 0 CHECK (resume_score BETWEEN 0 AND 100),
  domain_score FLOAT DEFAULT 0 CHECK (domain_score BETWEEN 0 AND 100),
  backlogs INT DEFAULT 0 CHECK (backlogs >= 0),
  attendance_percent FLOAT DEFAULT 75
    CHECK (attendance_percent BETWEEN 0 AND 100),
  internship_done BOOLEAN DEFAULT FALSE,
  projects_count INT DEFAULT 0 CHECK (projects_count >= 0),
  certifications_count INT DEFAULT 0 CHECK (certifications_count >= 0),
  readiness_score FLOAT DEFAULT 0,
  placement_probability FLOAT DEFAULT 0,
  readiness_category VARCHAR(20) DEFAULT 'Not Ready',
  placed_prediction INT DEFAULT 0,
  weekly_trend FLOAT[] DEFAULT ARRAY[]::FLOAT[],
  last_predicted_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Assessments table
CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL
    CHECK (type IN ('aptitude','dsa','interview',
                    'resume','communication','domain')),
  score FLOAT NOT NULL CHECK (score BETWEEN 0 AND 100),
  total_questions INT,
  correct_answers INT,
  time_taken_seconds INT,
  topic_breakdown JSONB DEFAULT '{}',
  attempted_at TIMESTAMP DEFAULT NOW()
);

-- AI Reports table (cached predictions)
CREATE TABLE IF NOT EXISTS ai_reports (
  id SERIAL PRIMARY KEY,
  student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  readiness_score FLOAT,
  placement_probability FLOAT,
  readiness_category VARCHAR(20),
  placed_prediction INT,
  skill_gaps JSONB DEFAULT '[]',
  recommendations JSONB DEFAULT '[]',
  input_snapshot JSONB DEFAULT '{}',
  generated_at TIMESTAMP DEFAULT NOW(),
  expires_at TIMESTAMP DEFAULT (NOW() + INTERVAL '24 hours')
);

-- Announcements table
CREATE TABLE IF NOT EXISTS announcements (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  body TEXT NOT NULL,
  type VARCHAR(30) NOT NULL
    CHECK (type IN ('company_visit','ai_alert','tpo_notice','general')),
  priority VARCHAR(10) DEFAULT 'normal'
    CHECK (priority IN ('low','normal','high','urgent')),
  target_department VARCHAR(50) DEFAULT 'ALL',
  created_by INT REFERENCES users(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Student announcement reads
CREATE TABLE IF NOT EXISTS announcement_reads (
  student_id INT REFERENCES students(id) ON DELETE CASCADE,
  announcement_id INT REFERENCES announcements(id) ON DELETE CASCADE,
  read_at TIMESTAMP DEFAULT NOW(),
  PRIMARY KEY (student_id, announcement_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_user_id ON students(user_id);
CREATE INDEX IF NOT EXISTS idx_students_department ON students(department);
CREATE INDEX IF NOT EXISTS idx_students_readiness ON students(readiness_score);
CREATE INDEX IF NOT EXISTS idx_assessments_student ON assessments(student_id);
CREATE INDEX IF NOT EXISTS idx_assessments_type ON assessments(type);
CREATE INDEX IF NOT EXISTS idx_ai_reports_student ON ai_reports(student_id);
CREATE INDEX IF NOT EXISTS idx_ai_reports_expires ON ai_reports(expires_at);
CREATE INDEX IF NOT EXISTS idx_announcements_type ON announcements(type);
