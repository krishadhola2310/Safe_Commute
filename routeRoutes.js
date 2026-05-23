const express = require("express");
const router = express.Router();

// Import controller using CommonJS
const { saveRoute, getRoutes } = require("../controllers/routeController");

// Define routes
router.post("/", saveRoute);
router.get("/", getRoutes);

// Export router
module.exports = router;
