const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    await ensureSchema();
    const pool = getPool();
    const [top25] = await pool.query(`
      SELECT s.enrollment_no, s.full_name, s.student_type,
             COALESCE(SUM(a.score), 0) AS total_score,
             COUNT(a.attempt_id)       AS attempts_count
      FROM students s
      LEFT JOIN attempts a ON s.enrollment_no = a.enrollment_no
      GROUP BY s.enrollment_no, s.full_name, s.student_type
      ORDER BY total_score DESC, attempts_count DESC
      LIMIT 25
    `);
    const [toppers] = await pool.query(`
      SELECT q.level_no, q.title,
             ANY_VALUE(s.enrollment_no) AS enrollment_no,
             ANY_VALUE(s.full_name)     AS full_name,
             MAX(a.score)               AS best_score,
             q.total_marks
      FROM quizzes q
      LEFT JOIN attempts a ON q.quiz_id = a.quiz_id
      LEFT JOIN students s ON a.enrollment_no = s.enrollment_no
      GROUP BY q.quiz_id, q.level_no, q.title, q.total_marks
      ORDER BY q.level_no ASC
    `);
    res.status(200).json({ top25, toppers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
