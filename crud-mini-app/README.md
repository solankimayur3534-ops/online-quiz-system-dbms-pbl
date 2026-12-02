# Student Record Manager — DBMS PPL CRUD Mini-Application

A standalone, zero-installation web application for **3rd Semester DBMS PPL Activity** demonstrating all four **CRUD** operations (**Create, Read, Update, Delete**) connected to an in-browser relational **SQLite** database (`sql.js` WebAssembly) with `localStorage` persistence.

## Files
- [index.html](index.html) — Complete web interface + SQLite database engine (`sql.js`).
- [schema.sql](schema.sql) — Relational table definition (`students`) and sample CRUD SQL queries.
- [REPORT.md](REPORT.md) — Finalized individual DBMS PPL Activity report.

## How to Run (Working Demo)
1. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox), **or** serve the folder locally (`python -m http.server 8080`).
2. Demonstrate all four CRUD operations live:
   - **C — Create (Insert):** Fill in Enrollment No., Full Name, Semester, Branch, Email, and CGPA, then click **+ Add Record (INSERT)**.
   - **R — Read (View):** All stored records appear in the structured table below (with live search filtering).
   - **U — Update (Edit):** Click **Edit** on any row, modify the fields, and click **Save Changes (UPDATE)**.
   - **D — Delete (Remove):** Click **Delete** on any row and confirm to remove the record from the database.
3. Observe the **Live SQL Query** bar at the top, which displays the exact SQL statement (`INSERT`, `SELECT`, `UPDATE`, `DELETE`) executed on each action.
