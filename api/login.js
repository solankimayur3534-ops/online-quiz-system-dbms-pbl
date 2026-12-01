const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { identifier, password } = req.body || {};
    if (!identifier || !password) return res.status(400).json({ error: "identifier and password required" });

    await ensureSchema();
    const pool = getPool();
    const id = String(identifier).trim();
    const [rows] = await pool.query(
      "SELECT enrollment_no, student_type, full_name, email FROM students WHERE (enrollment_no = ? OR LOWER(TRIM(email)) = LOWER(?)) AND password = ? LIMIT 1",
      [id, id, password]
    );
    if (!rows.length) return res.status(401).json({ error: "Invalid credentials" });
    res.status(200).json({
      enrollment_no: rows[0].enrollment_no,
      student_type: rows[0].student_type,
      first_name: rows[0].full_name,
      email: rows[0].email
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
