const express = require("express");
const router = express.Router();
const multer = require("multer");
const { Pool } = require("pg");

// ---------- Multer setup ----------
const upload = multer({ dest: "uploads/" });

// ---------- PostgreSQL setup ----------
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "Safe_Commute",
  password: process.env.DB_PASS || "safe_route",
  port: process.env.DB_PORT || 5432,
});

// ---------- GET: All incidents ----------
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM incidents ORDER BY created_at DESC"
    );
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error fetching incidents:", err);
    res.status(500).json({ error: "Failed to fetch incidents" });
  }
});

// ---------- POST: Add new incident ----------
router.post("/", upload.single("image"), async (req, res) => {
  try {
    const { type, description, latitude, longitude } = req.body;
    const imagePath = req.file ? req.file.path : null;

    if (!type || !latitude || !longitude) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const result = await pool.query(
      "INSERT INTO incidents (type, description, latitude, longitude, image_path, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [type, description, latitude, longitude, imagePath, "Pending"]
    );

    const newIncident = result.rows[0];

    // Real-time new incident
    if (req.io) req.io.emit("newIncident", newIncident);

    res.json({ success: true, incident: newIncident });
  } catch (err) {
    console.error("❌ Error inserting incident:", err);
    res.status(500).json({ error: "Failed to save incident" });
  }
});

// ---------- PATCH: Update incident status ----------
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "Status is required" });
    }

    const result = await pool.query(
      "UPDATE incidents SET status = $1 WHERE id = $2 RETURNING *",
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Incident not found" });
    }

    const updatedIncident = result.rows[0];

    // Real-time status update
    if (req.io) req.io.emit("incidentUpdated", updatedIncident);  // ✅ FIXED

    res.json({ success: true, incident: updatedIncident });
  } catch (err) {
    console.error("❌ Error updating status:", err);
    res.status(500).json({ error: "Failed to update status" });
  }
});

module.exports = router;
