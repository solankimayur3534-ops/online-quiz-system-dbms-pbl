# DBMS PPL Activity Report — Student Record Manager (CRUD Mini-Application)

**Course:** Database Management Systems (DBMS) — PPL Activity  
**Semester:** 3rd Semester  
**Student Name:** _[Enter Your Full Name]_  
**Enrollment No.:** _[Enter Your Enrollment No.]_  
**Branch:** Computer Science & Engineering (CSE)  

---

## 1. Objective

To design and develop a lightweight, database-connected mini-application (**Student Record Manager**) that demonstrates all four fundamental **CRUD** operations on a relational database:
- **C – Create (Insert):** Add new student records to the database.
- **R – Read (View):** Display stored records in a structured HTML table with search filtering.
- **U – Update (Edit):** Modify existing student records by Primary Key (`enrollment_no`).
- **D – Delete (Remove):** Delete records from the database with confirmation.

---

## 2. Technology Stack

| Component | Technology Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | HTML5, CSS3, Vanilla JavaScript | Structured form, table view, and interactive controls |
| **Database Engine** | SQLite via `sql.js` (WebAssembly) | Real relational SQL execution (`CREATE TABLE`, `INSERT`, `SELECT`, `UPDATE`, `DELETE`) |
| **Persistence** | Browser `localStorage` | Saves exported SQLite database binary across page reloads |

---

## 3. Database Schema (`schema.sql`)

The application uses a single normalized relational table `students` with `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, and `CHECK` constraints:

```sql
CREATE TABLE IF NOT EXISTS students (
    enrollment_no TEXT    PRIMARY KEY,
    full_name     TEXT    NOT NULL,
    semester      INTEGER NOT NULL CHECK (semester BETWEEN 1 AND 8),
    branch        TEXT    NOT NULL,
    email         TEXT    NOT NULL UNIQUE,
    cgpa          REAL    NOT NULL CHECK (cgpa >= 0 AND cgpa <= 10),
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Constraint Summary
- `enrollment_no` (`PRIMARY KEY`): Uniquely identifies every student record; prevents duplicate entries.
- `email` (`UNIQUE`): Ensures no two students share the same email address.
- `semester` (`CHECK (semester BETWEEN 1 AND 8)`): Restricts semester values to valid academic terms.
- `cgpa` (`CHECK (cgpa >= 0 AND cgpa <= 10)`): Enforces valid grade point averages.

---

## 4. CRUD Operations Implemented

### 4.1 C — Create (Insert)
- **UI Action:** User fills out the **Create New Student Record** form (`Enrollment No.`, `Full Name`, `Semester`, `Branch`, `Email`, `CGPA`) and clicks **+ Add Record (INSERT)**.
- **SQL Executed:**
  ```sql
  INSERT INTO students (enrollment_no, full_name, semester, branch, email, cgpa)
  VALUES (?, ?, ?, ?, ?, ?);
  ```
- **Result:** The new row is inserted into SQLite, saved to `localStorage`, and immediately shown in the table. Duplicate Primary Keys or Unique Emails trigger a clear database constraint error message.

### 4.2 R — Read (View)
- **UI Action:** On page load (and after every operation or search input), records are fetched from SQLite and rendered in a structured HTML `<table>`.
- **SQL Executed:**
  ```sql
  SELECT enrollment_no, full_name, semester, branch, email, cgpa
  FROM students
  ORDER BY enrollment_no ASC;
  ```
- **Search Filter Query:**
  ```sql
  SELECT enrollment_no, full_name, semester, branch, email, cgpa
  FROM students
  WHERE enrollment_no LIKE ? OR full_name LIKE ? OR branch LIKE ?
  ORDER BY enrollment_no ASC;
  ```

### 4.3 U — Update (Edit)
- **UI Action:** Clicking **Edit** on any table row loads that student's data into the form, locks the Primary Key (`enrollment_no` becomes read-only), and switches the button to **Save Changes (UPDATE)**.
- **SQL Executed:**
  ```sql
  UPDATE students
  SET full_name = ?, semester = ?, branch = ?, email = ?, cgpa = ?
  WHERE enrollment_no = ?;
  ```
- **Result:** The existing record is updated in-place in SQLite and the table refreshes immediately.

### 4.4 D — Delete (Remove)
- **UI Action:** Clicking **Delete** on any table row prompts for confirmation and removes the record.
- **SQL Executed:**
  ```sql
  DELETE FROM students
  WHERE enrollment_no = ?;
  ```
- **Result:** The row is permanently removed from SQLite and `localStorage`, and the table count updates.

---

## 5. Working Demo Walkthrough

1. Open `crud-mini-app/index.html` in a web browser.
2. Observe the 4 pre-seeded student records displayed in the **Stored Student Records** table (**Read**).
3. Enter a new student (e.g., `250220131005`, `Kavya Joshi`, `Sem 3`, `CSE`, `kavya@gecpatan.ac.in`, `8.90`) and click **+ Add Record (INSERT)** (**Create**).
4. Click **Edit** on `250220131005`, change CGPA to `9.05`, and click **Save Changes (UPDATE)** (**Update**).
5. Click **Delete** on a row and confirm to remove it (**Delete**).
6. Refresh the browser tab to verify that all changes persist in the database.

---

## 6. Conclusion

The **Student Record Manager** mini-application successfully demonstrates all four **CRUD** operations (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) on a relational SQLite database with constraint enforcement, a clean structured table interface, and a live SQL query preview.
