# Online Quiz System — DBMS PBL Activity No. 3

A **zero-installation** Online Quiz System that runs directly in any web browser, paired with the relational SQL schema (`schema.sql`) for your DBMS PBL submission.

## Features
- **Student Login & Registration**: Supports multiple students with persistent `localStorage` sessions.
- **Multiple-Choice Questions (MCQs)**: 2 DBMS quizzes with 5 MCQs each.
- **Automatic Result Calculation**: Instant grading, percentage calculation, `PASS`/`FAIL` status, and per-question answer breakdown.
- **Score History**: Persistent attempt history per student with timestamps, scores, and percentages.

## How to Run (No Installation Needed)
1. Double-click [index.html](index.html) to open it in any web browser (Chrome, Edge, Firefox, Safari).
2. Log in with the demo student account:
   - **Roll Number**: `CS101`
   - **Password**: `student123`

## Database Schema (`schema.sql`)
1. `students` — `student_id` (PK), `roll_number` (UNIQUE), `full_name`, `email` (UNIQUE), `password_hash`, `created_at`
2. `quizzes` — `quiz_id` (PK), `title`, `subject`, `description`, `total_marks`, `pass_marks`, `created_at`
3. `questions` — `question_id` (PK), `quiz_id` (FK → `quizzes`), `question_text`, `option_a`..`option_d`, `correct_option`, `marks`
4. `attempts` — `attempt_id` (PK), `student_id` (FK → `students`), `quiz_id` (FK → `quizzes`), `score`, `total_marks`, `percentage`, `status`, `attempted_at`
5. `student_answers` — `answer_id` (PK), `attempt_id` (FK → `attempts`), `question_id` (FK → `questions`), `selected_option`, `is_correct`
