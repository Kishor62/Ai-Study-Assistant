import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// --- Security & parsing middleware ---
app.use(helmet());
app.use(
  cors({
    origin: CLIENT_URL, // सिर्फ हमारा frontend ही API call कर सकता है
  }),
);
app.use(express.json({ limit: "1mb" })); // बहुत बड़े JSON bodies reject

// --- Routes ---
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AI Study Assistant API is running",
    timestamp: new Date().toISOString(),
  });
});

// --- 404 handler: unknown routes ---
app.use((req, res) => {
  res
    .status(404)
    .json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
