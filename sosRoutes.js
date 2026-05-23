// routes/sosRoutes.js
const express = require("express");
const router = express.Router();
const { Pool } = require("pg");

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "Safe_Commute",
  password: process.env.DB_PASS || "safe_route",
  port: process.env.DB_PORT || 5432,
});

// POST new SOS alert
router.post("/", async (req, res) => {
  try {
    const { latitude, longitude, services } = req.body;
    if (!latitude || !longitude) {
      return res.status(400).json({ message: "Missing coordinates" });
    }

    const result = await pool.query(
      `INSERT INTO sos_alerts (latitude, longitude, services, created_at)
       VALUES ($1, $2, $3, NOW()) RETURNING *`,
      [latitude, longitude, services.join(", ")]
    );

    // Emit live update to admin dashboard
    if (req.io) req.io.emit("newSOSAlert", result.rows[0]);

    res.status(201).json({ message: "SOS alert received!", alert: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to save SOS alert" });
  }
});

// GET all SOS alerts
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM sos_alerts ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch SOS alerts" });
  }
});

module.exports = router;
