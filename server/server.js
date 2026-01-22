console.log(">>> server/server.js START", new Date().toISOString());
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");

const healthRoutes = require("./routes/health.routes");
const fishRoutes = require("./routes/fish.routes");
const authRoutes = require("./routes/auth.routes");
const catchesRoutes = require("./routes/catches.routes");
const commentsRoutes = require("./routes/comments.routes");
const adminRoutes = require("./routes/admin.routes");

const app = express();

console.log("healthRoutes type:", typeof healthRoutes, healthRoutes?.stack ? "router" : healthRoutes);
console.log("fishRoutes type:", typeof fishRoutes, fishRoutes?.stack ? "router" : fishRoutes);
console.log("authRoutes type:", typeof authRoutes, authRoutes?.stack ? "router" : authRoutes);

// middleware
app.use(cors({
  origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

// API
app.use("/api/health", healthRoutes);
app.use("/api/fish", fishRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/catches", catchesRoutes);
app.use("/api/comments", commentsRoutes);
app.use("/api/admin", adminRoutes);

// Front jako static (opcjonalnie — możesz też dalej używać Live Server)
app.use(express.static(path.join(__dirname, "..", "public")));

// error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: { message: "Internal Server Error" } });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
console.log(">>> server/server.js END (after listen call)");