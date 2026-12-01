const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { enrollment_no, email } = req.body || {};
    if (!enrollment_no || !email) {
      return res.status(400).json({ error: "enrollment_no and email required" });
    }

    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT enrollment_no, student_type, full_name, email FROM students WHERE enrollment_no = ? AND LOWER(TRIM(email)) = LOWER(?) LIMIT 1",
      [String(enrollment_no).trim(), String(email).trim()]
    );
    if (!rows.length) {
      return res.status(404).json({ matched: false, error: "No matching account found" });
    }
    res.status(200).json({ matched: true, student: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
