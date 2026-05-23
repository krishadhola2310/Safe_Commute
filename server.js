// -------------------------
// ✅ IMPORTS
// -------------------------
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const http = require("http");
const { Server } = require("socket.io");
const multer = require("multer");
const { Pool } = require("pg");

// Routes
const authRoutes = require("./routes/authRoutes");
const baseRoutes = require("./routes/baseRoutes");
const routeRoutes = require("./routes/routeRoutes");
const incidentRoutes = require("./routes/incidents");
const sosRoutes = require("./routes/sosRoutes");
const communityFeedbackRoutes = require("./routes/communityFeedbackRoutes");

// -------------------------
// ✅ CONFIG
// -------------------------
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// -------------------------
// ✅ PostgreSQL Connection
// -------------------------
const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "Safe_Commute",
  password: process.env.DB_PASS || "safe_route",
  port: process.env.DB_PORT || 5432,
});

pool.connect()
  .then(() => console.log("✅ PostgreSQL connected"))
  .catch((err) => console.error("❌ DB connection failed:", err.message));

// -------------------------
// ✅ Multer setup
// -------------------------
const upload = multer({ dest: "uploads/" });

// -------------------------
// ✅ Socket.IO setup
// -------------------------
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Make io accessible in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// -------------------------
// ✅ ROUTES
// -------------------------
app.use("/api/auth", authRoutes);
app.use("/api", baseRoutes);
app.use("/api/route", routeRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/sos", sosRoutes);
app.use("/api/community-feedback", communityFeedbackRoutes);

// -------------------------
// ✅ Serve Frontend Pages
// -------------------------

// 🚀 Default route → open home.html first
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../Client/home.html"));
});

// ✅ Serve static files after defining home.html route
app.use(express.static(path.join(__dirname, "../Client")));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// 📄 Allow access to other .html pages
app.get("/:page", (req, res) => {
  const pageName = req.params.page;
  const filePath = path.join(__dirname, "../Client", `${pageName}.html`);

  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).send("❌ Page not found");
  }
});

// 🧩 Handle unknown API routes
app.use("/api/*", (req, res) => res.status(404).json({ error: "API route not found" }));

// -------------------------
// ✅ Socket.IO connection
// -------------------------
io.on("connection", (socket) => {
  console.log("🟢 Client connected");
  socket.on("disconnect", () => console.log("🔴 Client disconnected"));
});

// -------------------------
// ✅ START SERVER
// -------------------------
server.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🌐 Visit: http://localhost:${PORT}/`);
});

module.exports = { pool, io };
