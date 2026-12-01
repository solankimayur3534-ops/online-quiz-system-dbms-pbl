# Online Quiz System — DBMS PBL Project Report

**Course:** Database Management Systems (DBMS) — PBL Activity No. 3 (Application / Software Development)  
**Department:** Computer Science & Engineering (CSE)  
**Institution:** Government Engineering College (GEC), Patan  
**Submission Date:** 01-12-2026  

---

## 1. Abstract

The **Online Quiz System** is a zero-installation, browser-based Database Management System (DBMS) application designed for **GEC Patan (CSE)** students. It combines an interactive multi-level DBMS & SQL learning platform with real-time relational database execution directly inside the browser using **SQLite compiled to WebAssembly (`sql.js`)** and persistent cloud storage via **TiDB Cloud (MySQL-compatible)** through **Vercel Serverless Functions**.

The system enforces strict relational integrity—using the **12-digit Enrollment Number** as the Primary Key (`PRIMARY KEY`)—and implements class-list identity verification, sequential level unlocking, 1-hour failure cooldowns, restricted SQL Query Console access, first-try leaderboard scoring, and a 10-room **Master Boss Level** where students write live SQL queries against progressively complex multi-table schemas (from 1 table up to 10 interrelated tables).

---

## 2. Problem Statement & Objectives

Traditional quiz platforms treat databases purely as passive storage and do not expose students to relational design, constraints, or live query execution. This project solves both problems by:

1. **Enforcing Strict Academic Identity & Integrity:** Using `enrollment_no` (12-digit CSE GEC Patan number) as the Primary Key with `CHECK`, `UNIQUE`, and `FOREIGN KEY` constraints.
2. **Preventing Unauthorized Access:** Validating registrations against a pre-seeded `allowed_students` roster (first-name match, case-insensitive) and blocking direct queries on sensitive tables (`allowed_students`, `questions`) in the SQL Console.
3. **Progressive Mastery:** Gating Levels 1–6 sequentially, applying a 1-hour cooldown on failed attempts, revealing answers only after milestone completion, and recording only first-try marks for fair ranking.
4. **Hands-On SQL Practice:** Providing an in-browser SQL Query Console and a **Level 6 Master Boss Level** spanning 10 rooms (100 tasks total) across 1 to 10 relational tables.

---

## 3. System Architecture & How It Works

### 3.1 High-Level Architecture Diagram

```mermaid
flowchart TD
    User["Student Browser (index.html)"]
    UI["Minimalist Dark UI (HTML5 + CSS3 + JS)"]
    SQLJS["In-Browser SQLite Engine (sql.js WASM)"]
    LS["Browser localStorage (oqs_sqlite_db_v5_b64)"]
    API["Vercel Serverless API (/api/*.js)"]
    TiDB["TiDB Cloud MySQL (quiz_db)"]

    User --> UI
    UI --> SQLJS
    SQLJS <-->|"Auto-save / Restore Base64"| LS
    UI <-->|"HTTPS JSON (Optional Cloud Sync)"| API
    API <-->|"mysql2/promise SSL Pool"| TiDB
```

### 3.2 How the System Works (Step-by-Step)

1. **Initialization (`initDatabase`):**
   - On page load, `index.html` loads `sql-wasm.js` (`sql.js v1.10.3`) from CDN.
   - It checks `localStorage` under key `oqs_sqlite_db_v5_b64`. If a saved database exists, it decodes the Base64 binary into SQLite; otherwise, it executes `SCHEMA_AND_SEED` to create all tables and seed the 6 quiz levels, 40+ MCQ questions, `allowed_students` roster, and all 30+ Boss Level tables.
2. **Two-Step Registration & Verification:**
   - **Step 1 (Identity Check):** Student selects `Regular` or `D2D`. Regular students enter their 12-digit Enrollment No. (`250220131xxx`); D2D students select their D2D number (`D2D01`–`D2D10`, internally mapped to `260220130001`–`260220130010`). Clicking **Verify** checks format rules, ensures the student is not already registered in `students`, and verifies the number exists in `allowed_students`.
   - **Step 2 (First-Name Confirmation):** After Step 1 succeeds, the student enters their First Name (any surname is automatically stripped by `extractFirstName()` and compared case-insensitively against `allowed_students.first_name`), Email, and Password.
3. **Login & Password Reset:**
   - Students log in with Enrollment No. / D2D No. and Password.
   - If a student forgets their password, the **Reset Password** tab verifies their **Enrollment/D2D No. + Registered Email** against `students` and updates `password`.
4. **Quiz Progression & Cooldowns:**
   - **Levels 1–4:** 10 MCQs each, graded automatically.
   - **Level 5:** Practical TechNova Corp DBA Challenge (`UPDATE` & `DELETE` on `company_employees` inside a safe sandbox).
   - **Level 6 (Master Boss Level):** 10 progressive SQL rooms (Room 1 = 1 table, Room 2 = 2 tables, ..., Room 10 = 10 tables; 10 tasks per room = 100 marks, pass mark 70).
   - Failing any level inserts/updates a 1-hour (`3600` seconds) lock in `cooldowns`.
5. **Leaderboard & SQL Query Console:**
   - Both the **Top 25 Leaderboard** and querying `questions` in the **SQL Console** remain locked until the student passes **Level 1**.
   - `allowed_students` is permanently blocked from the SQL Console (`Access Denied`) to prevent students from reading the class roster.

### 3.3 End-to-End Sequence Flow

```mermaid
sequenceDiagram
    actor S as Student
    participant UI as Browser UI
    participant DB as SQLite (sql.js)
    participant LS as localStorage

    S->>UI: Enter Enrollment / D2D No. & click Verify
    UI->>DB: SELECT 1 FROM students WHERE enrollment_no = ?
    alt Already Registered
        DB-->>UI: Row exists
        UI-->>S: "Already registered! Please login using your password."
    else Not Yet Registered
        UI->>DB: SELECT first_name FROM allowed_students WHERE enrollment_no = ?
        DB-->>UI: Valid class record
        UI-->>S: Unlock Step 2 (First Name, Email, Password)
        S->>UI: Submit Registration
        UI->>DB: Verify LOWER(first_name) & INSERT INTO students
        UI->>LS: saveDb()
    end

    S->>UI: Start Level N & Submit Answers
    UI->>DB: Grade answers & check is_first_try
    UI->>DB: INSERT INTO attempts (...)
    alt Status == FAIL
        UI->>DB: INSERT OR REPLACE INTO cooldowns (unlock_at = now + 3600)
    end
    UI->>LS: saveDb()
    UI-->>S: Show Automatic Result & Conditional Answer Breakdown
```

---

## 4. Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    STUDENTS {
        TEXT enrollment_no PK "12-digit ID, NOT NULL, != 000000000000"
        TEXT student_type "REGULAR or D2D"
        TEXT first_name "NOT NULL"
        TEXT email UK "UNIQUE, NOT NULL"
        TEXT password "NOT NULL"
        DATETIME created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    ALLOWED_STUDENTS {
        TEXT enrollment_no PK "12-digit pre-approved ID"
        TEXT first_name "NOT NULL"
        TEXT student_type "REGULAR or D2D"
    }

    QUIZZES {
        INTEGER quiz_id PK "AUTO_INCREMENT"
        INTEGER level_no "1 to 6"
        TEXT title "NOT NULL"
        TEXT subject "NOT NULL"
        TEXT description "Nullable"
        INTEGER total_marks "CHECK > 0"
        INTEGER pass_marks "CHECK >= 0"
    }

    QUESTIONS {
        INTEGER question_id PK "AUTO_INCREMENT"
        INTEGER quiz_id FK "References QUIZZES(quiz_id)"
        TEXT question_text "NOT NULL"
        TEXT option_a "NOT NULL"
        TEXT option_b "NOT NULL"
        TEXT option_c "NOT NULL"
        TEXT option_d "NOT NULL"
        TEXT correct_option "CHECK IN ('A','B','C','D')"
        INTEGER marks "DEFAULT 1"
    }

    ATTEMPTS {
        INTEGER attempt_id PK "AUTO_INCREMENT"
        TEXT enrollment_no FK "References STUDENTS(enrollment_no)"
        INTEGER quiz_id FK "References QUIZZES(quiz_id)"
        INTEGER score "NOT NULL"
        INTEGER total_marks "NOT NULL"
        REAL percentage "NOT NULL"
        TEXT status "CHECK IN ('PASS','FAIL')"
        INTEGER is_first_try "1 = First Try, 0 = Retake"
        DATETIME attempted_at "DEFAULT CURRENT_TIMESTAMP"
    }

    COOLDOWNS {
        TEXT enrollment_no PK,FK "Composite PK with quiz_id"
        INTEGER quiz_id PK,FK "Composite PK with enrollment_no"
        INTEGER unlock_at "Unix timestamp (seconds)"
    }

    STUDENT_ANSWERS {
        INTEGER answer_id PK "AUTO_INCREMENT"
        INTEGER attempt_id FK "References ATTEMPTS(attempt_id)"
        INTEGER question_id FK "References QUESTIONS(question_id)"
        TEXT selected_option "A, B, C, or D"
        INTEGER is_correct "0 or 1"
    }

    ALLOWED_STUDENTS ||--o| STUDENTS : "authorizes registration"
    STUDENTS ||--o{ ATTEMPTS : "submits"
    QUIZZES ||--o{ ATTEMPTS : "attempted in"
    QUIZZES ||--|{ QUESTIONS : "contains"
    STUDENTS ||--o{ COOLDOWNS : "has lock on"
    QUIZZES ||--o{ COOLDOWNS : "locks"
    ATTEMPTS ||--|{ STUDENT_ANSWERS : "records"
    QUESTIONS ||--o{ STUDENT_ANSWERS : "answered in"
```

---

## 5. Detailed Database Schema: Entities, Attributes & Constraints

### 5.1 Core Application Entities

#### 1. `students`
Stores registered CSE GEC Patan students.

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `enrollment_no` | `TEXT` / `VARCHAR(12)` | **PRIMARY KEY**, `CHECK(length = 12 AND != '000000000000')` | Unique 12-digit student enrollment ID |
| `student_type` | `TEXT` / `ENUM` | `NOT NULL`, `CHECK IN ('REGULAR','D2D')` | Admission category |
| `first_name` | `TEXT` / `VARCHAR(100)` | `NOT NULL` | Student's first name (surname stripped) |
| `email` | `TEXT` / `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Used for identity & password reset |
| `password` | `TEXT` / `VARCHAR(100)` | `NOT NULL` | Account password |
| `created_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Registration timestamp |

#### 2. `allowed_students`
Pre-approved class roster (hidden from SQL Console).

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `enrollment_no` | `TEXT` | **PRIMARY KEY** | Pre-approved 12-digit enrollment ID |
| `first_name` | `TEXT` | `NOT NULL` | Authorized first name for verification |
| `student_type` | `TEXT` | `NOT NULL` | `'REGULAR'` or `'D2D'` |

#### 3. `quizzes`
Defines the 6 progressive quiz levels.

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `quiz_id` | `INTEGER` / `INT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique quiz identifier |
| `level_no` | `INTEGER` | `NOT NULL` | Sequential level number (`1`–`6`) |
| `title` | `TEXT` | `NOT NULL` | Level display title |
| `subject` | `TEXT` | `NOT NULL` | Subject name (`DBMS`) |
| `description` | `TEXT` | Nullable | Summary of topics covered |
| `total_marks` | `INTEGER` | `NOT NULL` | Maximum marks (`10` for L1–L5, `100` for L6) |
| `pass_marks` | `INTEGER` | `NOT NULL` | Minimum marks required to pass |

#### 4. `questions`
Stores MCQs for Levels 1–5 (hidden in SQL Console until Level 1 is passed).

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `question_id` | `INTEGER` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique question ID |
| `quiz_id` | `INTEGER` | **FOREIGN KEY** → `quizzes(quiz_id)` | Parent quiz level |
| `question_text` | `TEXT` | `NOT NULL` | Question prompt |
| `option_a`..`option_d` | `TEXT` | `NOT NULL` | Four MCQ choices |
| `correct_option` | `TEXT` | `NOT NULL`, `CHECK IN ('A','B','C','D')` | Correct answer key |
| `marks` | `INTEGER` | `NOT NULL`, `DEFAULT 1` | Weightage per question |

#### 5. `attempts`
Records every quiz submission and score history.

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `attempt_id` | `INTEGER` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique attempt ID |
| `enrollment_no` | `TEXT` | **FOREIGN KEY** → `students(enrollment_no)` | Student who took the quiz |
| `quiz_id` | `INTEGER` | **FOREIGN KEY** → `quizzes(quiz_id)` | Quiz attempted |
| `score` | `INTEGER` | `NOT NULL` | Marks obtained |
| `total_marks` | `INTEGER` | `NOT NULL` | Total possible marks |
| `percentage` | `REAL` / `DECIMAL(5,2)` | `NOT NULL` | Computed percentage |
| `status` | `TEXT` / `ENUM` | `NOT NULL`, `CHECK IN ('PASS','FAIL')` | Pass/fail outcome |
| `is_first_try` | `INTEGER` / `TINYINT(1)` | `NOT NULL`, `DEFAULT 1` | `1` for first attempt, `0` for retakes |
| `attempted_at` | `DATETIME` | `DEFAULT CURRENT_TIMESTAMP` | Submission timestamp |

#### 6. `cooldowns`
Tracks 1-hour retry locks after failed attempts using a **Composite Primary Key**.

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `enrollment_no` | `TEXT` | **PRIMARY KEY (Composite)**, FK → `students` | Locked student |
| `quiz_id` | `INTEGER` | **PRIMARY KEY (Composite)**, FK → `quizzes` | Locked quiz level |
| `unlock_at` | `INTEGER` | `NOT NULL` | Unix epoch timestamp (`now + 3600`) |

#### 7. `student_answers` (Defined in `schema.sql`)
Stores per-question selected options for detailed auditability.

| Attribute | Data Type | Key / Constraint | Description |
|---|---|---|---|
| `answer_id` | `INTEGER` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique answer row ID |
| `attempt_id` | `INTEGER` | **FOREIGN KEY** → `attempts(attempt_id)` | Parent attempt |
| `question_id` | `INTEGER` | **FOREIGN KEY** → `questions(question_id)` | Question answered |
| `selected_option` | `TEXT` | `CHECK IN ('A','B','C','D')` | Student's choice |
| `is_correct` | `INTEGER` | `NOT NULL`, `CHECK IN (0, 1)` | Correctness flag |

---

### 5.2 Sandbox & Master Boss Level Entities (Level 5 & Level 6)

- **Level 5 Sandbox:** `company_employees(emp_id, emp_name, department, salary)` — used for live `UPDATE` and `DELETE` DBA tasks.
- **Level 6 (Master Boss Level — 10 Progressive Rooms, 34 Tables Total):**

| Room | Tables Count | Table Names | SQL Concepts Tested |
|---|---|---|---|
| **Room 1** | 1 | `b1_emp` | `SELECT`, `WHERE`, `ORDER BY`, `COUNT`, `AVG`, `MAX`, `LIKE`, `GROUP BY` |
| **Room 2** | 2 | `b2_emp`, `b2_dept` | `INNER JOIN`, `LEFT JOIN`, department aggregations, `HAVING` |
| **Room 3** | 3 | `b3_students`, `b3_courses`, `b3_enroll` | 3-table M:N joins, grade filtering, course enrollment counts |
| **Room 4** | 2 | `b4_products`, `b4_orders` | Inventory & revenue (`price * qty`), `SUM`, top-selling products |
| **Room 5** | 3 | `b5_customers`, `b5_accounts`, `b5_txn` | Banking ledger joins, transaction totals, tier filtering |
| **Room 6** | 2 | `b6_inv`, `b6_sup` | Supply chain joins, supplier ratings, stock valuation |
| **Room 7** | 3 | `b7_sales`, `b7_emp`, `b7_region` | Regional sales targets, employee performance vs target |
| **Room 8** | 3 | `b8_staff`, `b8_proj`, `b8_task` | Project management, completion ratios (`done = 1`), budgets |
| **Room 9** | 5 | `b9_univ`, `b9_prof`, `b9_course`, `b9_student`, `b9_grade` | University hierarchy, GPA/marks analytics, multi-hop joins |
| **Room 10** | 10 | `b10_company`, `b10_emp`, `b10_proj`, `b10_client`, `b10_contract`, `b10_product`, `b10_sale`, `b10_dept`, `b10_office`, `b10_award` | Enterprise 10-table analytics, subqueries, multi-level aggregations |

---

## 6. Relationships & Cardinality Analysis

1. **`quizzes` (1) ──< `questions` (N):** One quiz contains multiple MCQ questions (`quiz_id` FK in `questions`).
2. **`students` (1) ──< `attempts` (N):** One student can make multiple quiz attempts across levels (`enrollment_no` FK in `attempts`).
3. **`quizzes` (1) ──< `attempts` (N):** One quiz can have many attempts from different students (`quiz_id` FK in `attempts`). Together, `attempts` resolves the **M:N** relationship between `students` and `quizzes`.
4. **`students` (M) ──< `cooldowns` >── `quizzes` (N):** Composite PK `(enrollment_no, quiz_id)` ensures at most one active cooldown timer per student per quiz.
5. **`allowed_students` (1) ── (0..1) `students`:** Pre-registration authorization lookup; only pre-listed enrollment numbers can create a `students` row.
6. **`attempts` (1) ──< `student_answers` (N) >── `questions` (1):** Resolves M:N between an attempt and the questions answered in it.

---

## 7. Normalization Analysis

| Normal Form | Verification in This Schema |
|---|---|
| **1NF (First Normal Form)** | Every attribute holds atomic values (e.g., `first_name` stores only the first name; `option_a`–`option_d` are separate atomic columns; no repeating groups). |
| **2NF (Second Normal Form)** | Single-column PKs (`enrollment_no`, `quiz_id`, `question_id`, `attempt_id`) automatically satisfy 2NF. In the composite-PK table `cooldowns(enrollment_no, quiz_id, unlock_at)`, `unlock_at` depends on the **entire** composite key `(enrollment_no, quiz_id)`. |
| **3NF (Third Normal Form)** | No transitive dependencies exist. Student details (`first_name`, `email`) live only in `students`; quiz metadata (`title`, `total_marks`) lives in `quizzes`; `attempts` references them via foreign keys without duplicating student names or quiz titles. |
| **BCNF (Boyce-Codd Normal Form)** | Every non-trivial functional dependency has a superkey on the left-hand side (`enrollment_no -> student_type, first_name, email, password`; `email -> enrollment_no` since `email` is `UNIQUE`). |

---

## 8. Security, Access Control & Business Rules

1. **Enrollment Validation:**
   - Must be exactly 12 digits and not `000000000000`.
   - Regular CSE GEC Patan range: `250220131001`–`250220131154` (`155–157` excluded).
   - D2D students use `D2D01`–`D2D10` in the UI (mapped to `260220130001`–`260220130010`).
2. **Duplicate Account Protection:** Attempting to register an already-registered Enrollment/D2D No. immediately prompts *"Already registered! Please login using your password."*
3. **Password Reconfiguration:** Students can reset their password via **Enrollment/D2D No. + Registered Email** verification.
4. **SQL Console Sandbox Guardrails:**
   - Queries referencing `allowed_students` are always blocked.
   - Queries referencing `questions` are blocked until Level 1 is passed.
5. **Fair Scoring & Answer Visibility:**
   - `is_first_try = 1` marks count toward primary first-try records.
   - Levels 1–3 answers are revealed only after passing all 3 levels; Levels 4–5 answers are revealed after passing Level 5; Level 6 provides immediate per-task query verification.
   - Top 25 Leaderboard unlocks only after passing Level 1.

---

## 9. Cloud Persistence Architecture (`api/` + TiDB Cloud)

For multi-user persistence when hosted on **Vercel**, the `api/` directory provides Node.js serverless endpoints backed by **TiDB Cloud**:

- [api/_db.js](file:///c:/Users/solan/Downloads/sql%20project/api/_db.js): Creates a `mysql2/promise` SSL connection pool targeting `quiz_db` directly and runs `ensureSchema()` once per cold start to initialize `quiz_db`, create tables, and seed all 6 quiz levels.
- `GET /api/health` ([api/health.js](file:///c:/Users/solan/Downloads/sql%20project/api/health.js)): Verifies TiDB connectivity (`{"connected":true}`).
- `POST /api/register` ([api/register.js](file:///c:/Users/solan/Downloads/sql%20project/api/register.js)): Persists newly registered students to TiDB.
- `POST /api/submit` ([api/submit.js](file:///c:/Users/solan/Downloads/sql%20project/api/submit.js)): Records quiz attempts in TiDB.
- `GET /api/leaderboard` ([api/leaderboard.js](file:///c:/Users/solan/Downloads/sql%20project/api/leaderboard.js)): Returns the Top 25 students and per-level toppers.

---

## 10. Sample SQL Queries Used in the System

```sql
-- 1. Top 25 Leaderboard Query (Aggregation + LEFT JOIN)
SELECT s.enrollment_no, s.first_name, s.student_type,
       COALESCE(SUM(a.score), 0) AS total_score,
       COUNT(a.attempt_id)       AS attempts_count
FROM students s
LEFT JOIN attempts a ON s.enrollment_no = a.enrollment_no
GROUP BY s.enrollment_no
ORDER BY total_score DESC, attempts_count DESC
LIMIT 25;

-- 2. Student Score History Lookup (Multi-table JOIN)
SELECT s.enrollment_no, s.first_name, q.title AS quiz,
       a.score, a.total_marks, a.percentage, a.status, a.attempted_at
FROM attempts a
JOIN students s ON a.enrollment_no = s.enrollment_no
JOIN quizzes  q ON a.quiz_id       = q.quiz_id
WHERE s.enrollment_no = '250220131001'
ORDER BY a.attempt_id DESC;

-- 3. Level 5 DBA Challenge (DML Operations)
UPDATE company_employees SET salary = 85000 WHERE emp_name = 'Priya';
DELETE FROM company_employees WHERE emp_name = 'Rahul';
```

---

## 11. Conclusion & Future Scope

The **Online Quiz System** demonstrates practical mastery of relational database design, constraint enforcement, normalization (1NF–BCNF), and full-stack SQL integration without requiring local database installation.

**Future Enhancements:**
- Automated synchronization between local `sql.js` attempts and TiDB Cloud `/api/submit`.
- Faculty admin dashboard for uploading CSV class rosters into `allowed_students` and viewing batch-wise analytics.
- Timed exams and randomized question banks per attempt.
