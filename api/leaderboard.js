const { getPool } = require("./_db");

module.exports = async function handler(req, res) {
  try {
    const pool = getPool();
    const [top25] = await pool.query(`
      SELECT s.enrollment_no, s.full_name, s.student_type,
             COALESCE(SUM(a.score), 0) AS total_score,
             COUNT(a.attempt_id) AS attempts_count
      FROM students s
      LEFT JOIN attempts a ON s.enrollment_no = a.enrollment_no
      GROUP BY s.enrollment_no, s.full_name, s.student_type
      ORDER BY total_score DESC, attempts_count ASC
      LIMIT 25
    `);
    res.status(200).json({ top25 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
