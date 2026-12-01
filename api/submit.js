const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { enrollment_no, quiz_id, score, total_marks, percentage, status, is_first_try } = req.body || {};
    if (!enrollment_no || !quiz_id) return res.status(400).json({ error: "enrollment_no and quiz_id required" });
    if (!/^\d{12}$/.test(String(enrollment_no))) return res.status(400).json({ error: "Invalid enrollment_no" });
    if (!["PASS", "FAIL"].includes(status)) return res.status(400).json({ error: "Invalid status" });
    if (typeof score !== "number" || typeof total_marks !== "number" || score < 0 || total_marks <= 0)
      return res.status(400).json({ error: "Invalid score or total_marks" });

    await ensureSchema();
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO attempts (enrollment_no, quiz_id, score, total_marks, percentage, status, is_first_try) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [enrollment_no, quiz_id, score, total_marks, percentage, status, is_first_try ?? 1]
    );
    res.status(201).json({ attempt_id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
