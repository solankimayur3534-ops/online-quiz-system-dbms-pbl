-- ============================================================================
-- Online Quiz System - DBMS PBL Activity No. 3 (GEC Patan - CSE Only)
-- Database Schema (SQLite / Standard SQL)
-- Primary Key of students: enrollment_no (12-digit)
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. Students Table (Enrollment No. as Primary Key)
CREATE TABLE IF NOT EXISTS students (
    enrollment_no TEXT    PRIMARY KEY CHECK (length(enrollment_no) = 12 AND enrollment_no != '000000000000'),
    student_type  TEXT    NOT NULL CHECK (student_type IN ('REGULAR', 'D2D')),
    full_name     TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    password      TEXT    NOT NULL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Quizzes Table
CREATE TABLE IF NOT EXISTS quizzes (
    quiz_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    title         TEXT    NOT NULL,
    subject       TEXT    NOT NULL,
    description   TEXT,
    total_marks   INTEGER NOT NULL CHECK (total_marks > 0),
    pass_marks    INTEGER NOT NULL CHECK (pass_marks >= 0),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Questions Table (Multiple-Choice Questions)
CREATE TABLE IF NOT EXISTS questions (
    question_id    INTEGER PRIMARY KEY AUTOINCREMENT,
    quiz_id        INTEGER NOT NULL,
    question_text  TEXT    NOT NULL,
    option_a       TEXT    NOT NULL,
    option_b       TEXT    NOT NULL,
    option_c       TEXT    NOT NULL,
    option_d       TEXT    NOT NULL,
    correct_option TEXT    NOT NULL CHECK (correct_option IN ('A', 'B', 'C', 'D')),
    marks          INTEGER NOT NULL DEFAULT 1 CHECK (marks > 0),
    FOREIGN KEY (quiz_id) REFERENCES quizzes(quiz_id) ON DELETE CASCADE
);

-- 4. Attempts Table (Score History)
CREATE TABLE IF NOT EXISTS attempts (
    attempt_id     INTEGER PRIMARY KEY AUTOINCREMENT,
    enrollment_no  TEXT    NOT NULL,
    quiz_id        INTEGER NOT NULL,
    score          INTEGER NOT NULL DEFAULT 0,
    total_marks    INTEGER NOT NULL,
    percentage     REAL    NOT NULL,
    status         TEXT    NOT NULL CHECK (status IN ('PASS', 'FAIL')),
    attempted_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (enrollment_no) REFERENCES students(enrollment_no) ON DELETE CASCADE,
    FOREIGN KEY (quiz_id)       REFERENCES quizzes(quiz_id)          ON DELETE CASCADE
);

-- 5. Student Answers Table (Per-Question Breakdown)
CREATE TABLE IF NOT EXISTS student_answers (
    answer_id       INTEGER PRIMARY KEY AUTOINCREMENT,
    attempt_id      INTEGER NOT NULL,
    question_id     INTEGER NOT NULL,
    selected_option TEXT    CHECK (selected_option IN ('A', 'B', 'C', 'D')),
    is_correct      INTEGER NOT NULL CHECK (is_correct IN (0, 1)),
    FOREIGN KEY (attempt_id)  REFERENCES attempts(attempt_id)   ON DELETE CASCADE,
    FOREIGN KEY (question_id) REFERENCES questions(question_id) ON DELETE CASCADE
);
