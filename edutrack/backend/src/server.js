require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");

connectDB();

const app = express();

app.use(helmet());
app.use(cors({
  origin: (process.env.CLIENT_URL || "http://localhost:5173").split(","),
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 300, standardHeaders: true, legacyHeaders: false }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/health", (req, res) => res.json({ success: true, status: "healthy", service: "EduTrack AI API", timestamp: new Date().toISOString() }));

app.use("/api/auth",      require("./routes/authRoutes"));
app.use("/api/student",   require("./routes/studentRoutes"));
app.use("/api/mentor",    require("./routes/mentorRoutes"));
app.use("/api/company",   require("./routes/companyRoutes"));
app.use("/api/report",    require("./routes/reportRoutes"));
app.use("/api/roadmap",   require("./routes/roadmapRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));

app.use((req, res) => res.status(404).json({ success: false, message: `Route ${req.method} ${req.originalUrl} not found.` }));

app.use((err, req, res, next) => {
  console.error(err);
  if (err.name === "ValidationError") return res.status(400).json({ success: false, message: "Validation error.", errors: Object.values(err.errors).map(e => e.message) });
  if (err.code === 11000) return res.status(409).json({ success: false, message: "Duplicate entry." });
  res.status(err.statusCode || 500).json({ success: false, message: err.message || "Server error." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀  EduTrack AI API → http://localhost:${PORT}`);
  console.log(`📡  Health → http://localhost:${PORT}/health\n`);
});

module.exports = app;
