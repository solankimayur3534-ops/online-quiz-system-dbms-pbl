-- ============================================================================
-- Student Record Manager — DBMS PPL Activity (3rd Semester)
-- Standalone Relational Database Schema & CRUD Queries (SQLite / Standard SQL)
-- ============================================================================

CREATE TABLE IF NOT EXISTS students (
    enrollment_no TEXT    PRIMARY KEY,
    full_name     TEXT    NOT NULL,
    semester      INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    branch        TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    cgpa          REAL    NOT NULL CHECK (cgpa >= 0 AND cgpa <= 10),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Sample CRUD Operations
-- ============================================================================

-- C — CREATE (Insert new records)
INSERT INTO students (enrollment_no, full_name, semester, branch, email, cgpa) VALUES
    ('250220131001', 'Aarav Patel', 3, 'CSE', 'aarav.patel@gecpatan.ac.in', 8.65),
    ('250220131002', 'Diya Shah',   3, 'CSE', 'diya.shah@gecpatan.ac.in',   9.10),
    ('250220131003', 'Rohan Mehta', 3, 'IT',  'rohan.mehta@gecpatan.ac.in', 7.95),
    ('250220131004', 'Priya Desai', 3, 'CSE', 'priya.desai@gecpatan.ac.in', 8.40);

-- R — READ (View stored records)
SELECT enrollment_no, full_name, semester, branch, email, cgpa
FROM students
ORDER BY enrollment_no ASC;

-- U — UPDATE (Modify an existing record)
UPDATE students
SET full_name = 'Aarav K. Patel', cgpa = 8.80
WHERE enrollment_no = '250220131001';

-- D — DELETE (Remove a record)
DELETE FROM students
WHERE enrollment_no = '250220131003';
