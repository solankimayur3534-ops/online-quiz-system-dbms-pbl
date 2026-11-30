const mysql = require("mysql2/promise");

let pool;
let schemaReadyPromise = null;

function buildDbUri(rawUri, dbName) {
  const url = new URL(rawUri);
  url.pathname = `/${dbName}`;
  return url.toString();
}

function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }
    pool = mysql.createPool({
      uri: buildDbUri(process.env.DATABASE_URL, "quiz_db"),
      ssl: { rejectUnauthorized: true },
      waitForConnections: true,
      connectionLimit: 5
    });
  }
  return pool;
}

// Auto-create quiz_db and schema once per cold start
async function ensureSchema() {
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL environment variable is not set");
      }
      // Connect to sys first to ensure quiz_db exists
      const adminConn = await mysql.createConnection({
        uri: buildDbUri(process.env.DATABASE_URL, "sys"),
        ssl: { rejectUnauthorized: true }
      });
      try {
        await adminConn.query(`CREATE DATABASE IF NOT EXISTS quiz_db`);
      } finally {
        await adminConn.end();
      }

      const dbPool = getPool();
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS students (
          enrollment_no VARCHAR(12) PRIMARY KEY,
          student_type  ENUM('REGULAR','D2D') NOT NULL,
          full_name     VARCHAR(100) NOT NULL,
          email         VARCHAR(100) NOT NULL UNIQUE,
          password      VARCHAR(100) NOT NULL,
          created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `);
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS quizzes (
          quiz_id     INT AUTO_INCREMENT PRIMARY KEY,
          level_no    INT NOT NULL,
          title       VARCHAR(200) NOT NULL,
          subject     VARCHAR(100) NOT NULL,
          description TEXT,
          total_marks INT NOT NULL,
          pass_marks  INT NOT NULL
        )
      `);
      await dbPool.query(`
        CREATE TABLE IF NOT EXISTS attempts (
          attempt_id    INT AUTO_INCREMENT PRIMARY KEY,
          enrollment_no VARCHAR(12) NOT NULL,
          quiz_id       INT NOT NULL,
          score         INT NOT NULL,
          total_marks   INT NOT NULL,
          percentage    DECIMAL(5,2) NOT NULL,
          status        ENUM('PASS','FAIL') NOT NULL,
          is_first_try  TINYINT(1) NOT NULL DEFAULT 1,
          attempted_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (enrollment_no) REFERENCES students(enrollment_no),
          FOREIGN KEY (quiz_id)       REFERENCES quizzes(quiz_id)
        )
      `);
      await dbPool.query(`
        INSERT IGNORE INTO quizzes (quiz_id, level_no, title, subject, description, total_marks, pass_marks) VALUES
        (1, 1, 'Level 1: DBMS & SQL Fundamentals', 'DBMS', 'Basic SQL, keys, normalization, and ACID properties.', 10, 5),
        (2, 2, 'Level 2: Joins, Subqueries & Constraints', 'DBMS', 'Intermediate SQL joins, group by, and constraints.', 10, 5),
        (3, 3, 'Level 3: Transactions, Indexing & B-Trees', 'DBMS', 'Concurrency control, deadlocks, and indexing.', 10, 6),
        (4, 4, 'Level 4: Relational Algebra & Normalization', 'DBMS', '3NF, BCNF, functional dependencies, and relational algebra.', 10, 6),
        (5, 5, 'Level 5: DBA Challenge & Query Optimization', 'DBMS', 'Practical DBA SQL challenge + advanced optimization.', 10, 6),
        (6, 6, 'Level 6: Master Boss Level', 'DBMS', '10 progressive SQL rooms from 1 table to 10 tables.', 100, 70)
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  return schemaReadyPromise;
}

module.exports = { getPool, ensureSchema };
