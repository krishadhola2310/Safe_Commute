const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const pool = require("../db"); // import your db.js

// ------------------- SIGNUP -------------------
router.post("/signup", async (req, res) => {
    const { username, email, password, role, phone, emergency_contact } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: "Username, email, and password are required" });
    }

    try {
        // check if user already exists
        const existingUser = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (existingUser.rows.length > 0) {
            return res.status(400).json({ message: "Email already registered" });
        }

        // hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // insert user
        const newUser = await pool.query(
            `INSERT INTO users 
            (username, email, password, role, phone, emergency_contact) 
            VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [username, email, hashedPassword, role || "user", phone || null, emergency_contact || null]
        );

        res.status(201).json({ message: "User created successfully", user: newUser.rows[0] });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error" });
    }
});

// ------------------- LOGIN -------------------
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
    }

    try {
        // check user exists
        const userQuery = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        if (userQuery.rows.length === 0) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const user = userQuery.rows[0];

        // compare password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        // respond with user info (omit password)
        const { password: pwd, ...userWithoutPassword } = user;
        res.status(200).json({ message: "Login successful", user: userWithoutPassword });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
