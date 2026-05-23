const express = require("express");
const router = express.Router();

// Import controller using CommonJS
const { home } = require("../controllers/baseController");

// Define routes
router.get("/", home);

// Export router
module.exports = router;
