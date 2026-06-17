require("dotenv").config();
const express    = require("express");
const cors       = require("cors");
const helmet     = require("helmet");
const morgan     = require("morgan");
const rateLimit  = require("express-rate-limit");
const connectDB  = require("./config/db");

const app = express();

// Connect MongoDB
connectDB();

// Core middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));

// Rate limiting
app.use("/api/auth",    rateLimit({ windowMs: 15 * 60 * 1000, max: 30, message: "Too many requests, try again later" }));
app.use("/api/orders",  rateLimit({ windowMs: 15 * 60 * 1000, max: 60 }));
app.use("/api/contact", rateLimit({ windowMs: 60 * 60 * 1000, max: 10 }));

// Routes
app.use("/api/auth",    require("./routes/auth"));
app.use("/api/orders",  require("./routes/orders"));
app.use("/api/contact", require("./routes/contact"));

// Health check
app.get("/api/health", (req, res) =>
  res.json({ status: "ok", env: process.env.NODE_ENV, time: new Date() })
);

// 404 handler
app.use((req, res) =>
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` })
);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Bowlistry API running on http://localhost:${PORT}`);
  console.log(`📡 MongoDB: ${process.env.MONGODB_URI ? "connected (check logs)" : "⚠️  MONGODB_URI not set"}`);
  console.log(`💳 Razorpay: ${process.env.RAZORPAY_KEY_ID ? "configured" : "⚠️  Not configured"}\n`);
});
