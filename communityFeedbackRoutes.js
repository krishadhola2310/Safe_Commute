const express = require("express");
const router = express.Router();
const pool = require("../db"); // your existing db connection

// ✅ Add feedback
router.post("/", async (req, res) => {
  try {
    const { area, username, rating, message } = req.body;
    if (!area || !rating)
      return res.status(400).json({ error: "Area and rating required" });

    await pool.query(
      "INSERT INTO community_feedback (area, username, rating, message) VALUES ($1, $2, $3, $4)",
      [area, username, rating, message]
    );

    res.json({ success: true, message: "Feedback submitted" });
  } catch (err) {
    console.error("Error adding feedback:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// ✅ Get all feedback
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM community_feedback ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching feedback:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
