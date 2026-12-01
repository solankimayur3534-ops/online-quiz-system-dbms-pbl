const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const { enrollment_no, student_type, full_name, email, password } = req.body || {};
    if (!enrollment_no || !full_name || !email || !password || !student_type)
      return res.status(400).json({ error: "All fields required" });
    if (!/^\d{12}$/.test(String(enrollment_no)) || enrollment_no === "000000000000")
      return res.status(400).json({ error: "Invalid 12-digit enrollment_no" });
    if (!["REGULAR", "D2D"].includes(student_type))
      return res.status(400).json({ error: "Invalid student_type" });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email)))
      return res.status(400).json({ error: "Invalid email format" });

    await ensureSchema();
    const pool = getPool();
    await pool.query(
      "INSERT INTO students (enrollment_no, student_type, full_name, email, password) VALUES (?, ?, ?, ?, ?)",
      [enrollment_no, student_type, full_name, email, password]
    );
    res.status(201).json({ enrollment_no, full_name });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Enrollment No. or Email already registered." });
    res.status(500).json({ error: err.message });
  }
};
