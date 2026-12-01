const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { enrollment_no, email, password } = req.body || {};
    if (!enrollment_no || !email || !password) {
      return res.status(400).json({ error: "enrollment_no, email, and password required" });
    }
    if (String(password).length < 4) {
      return res.status(400).json({ error: "Password must be at least 4 characters" });
    }

    await ensureSchema();
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT enrollment_no FROM students WHERE enrollment_no = ? AND LOWER(TRIM(email)) = LOWER(?) LIMIT 1",
      [String(enrollment_no).trim(), String(email).trim()]
    );
    if (!rows.length) {
      return res.status(404).json({ error: "No matching account found" });
    }

    await pool.query(
      "UPDATE students SET password = ? WHERE enrollment_no = ?",
      [password, rows[0].enrollment_no]
    );
    res.status(200).json({ updated: true, enrollment_no: rows[0].enrollment_no });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
