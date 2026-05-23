const pool = require("../db"); // CommonJS require

// Save a new route
const saveRoute = async (req, res) => {
  const { start, end, distance_km } = req.body;
  try {
    await pool.query(
      "INSERT INTO routes (start_point, end_point, distance_km) VALUES ($1, $2, $3)",
      [start, end, distance_km]
    );
    res.status(201).json({ message: "✅ Route saved successfully" });
  } catch (err) {
    console.error("❌ Error saving route:", err.message);
    res.status(500).json({ error: "Database error" });
  }
};

// Get all routes
const getRoutes = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM routes ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Export functions using CommonJS
module.exports = { saveRoute, getRoutes };
