
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const db = require("./db");

const ticketsRouter = require("./routes/tickets");
const transcribeRouter = require("./routes/transcribe");
const speakRouter = require("./routes/speak");

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173"
}));

app.use(express.json({ limit: "1mb" }));

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    service: "VaaniDesk API",
    status: "running"
  });
});

// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      success: true,
      database: "connected"
    });
  } catch (error) {
    console.error("Database health check failed:", error.message);

    res.status(503).json({
      success: false,
      database: "unavailable"
    });
  }
});

// Application routes
app.use("/api/tickets", ticketsRouter);
app.use("/api/transcribe", transcribeRouter);
app.use("/api/speak", speakRouter);

const port = process.env.PORT || 5000;

app.listen(port, () => {
  console.log(`VaaniDesk API running on port ${port}`);
});
