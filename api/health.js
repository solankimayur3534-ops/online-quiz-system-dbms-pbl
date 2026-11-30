const { getPool, ensureSchema } = require("./_db");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    await ensureSchema();
    const pool = getPool();
    await pool.query("USE quiz_db");
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.status(200).json({ connected: true, tidb: rows[0] });
  } catch (err) {
    res.status(500).json({ connected: false, error: err.message });
  }
};
