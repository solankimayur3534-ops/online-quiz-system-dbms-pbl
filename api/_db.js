const mysql = require("mysql2/promise");

let pool;

function getPool() {
  if (!pool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }
    // TiDB Cloud uses `sys` database in connection string; we switch to quiz_db at query time
    pool = mysql.createPool({
      uri: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: true },
      waitForConnections: true,
      connectionLimit: 5
    });
  }
  return pool;
}

// Auto-create quiz_db schema on first connection
async function ensureSchema() {
  const pool = getPool();
  await pool.query(`CREATE DATABASE IF NOT EXISTS quiz_db`);
  await pool.query(`USE quiz_db`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      enrollment_no VARCHAR(12) PRIMARY KEY,
      student_type  ENUM('REGULAR','D2D') NOT NULL,
      full_name     VARCHAR(100) NOT NULL,
      email         VARCHAR(100) NOT NULL UNIQUE,
      password      VARCHAR(100) NOT NULL,
      created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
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
  await pool.query(`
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
}

module.exports = { getPool, ensureSchema };
