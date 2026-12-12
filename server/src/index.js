import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pdfRoutes from "./routes/pdfRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { connectDB } from "./config/db.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Comma से अलग कई URLs: "http://localhost:5173,https://my-app.vercel.app"
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);

// --- Security & parsing ---
app.use(helmet());
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "1mb" }));

// --- Health check (rate limit से बाहर) ---
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AI Study Assistant API is running",
    timestamp: new Date().toISOString(),
  });
});

// --- API routes ---
app.use("/api", apiLimiter);
app.use("/api/pdf", pdfRoutes);
app.use("/api/notes", notesRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/auth", authRoutes);

// --- 404 + error handler (हमेशा सबसे आखिर में) ---
app.use(notFound);
app.use(errorHandler);

async function start() {
  // DB न हो तो भी server चलता रहेगा; सिर्फ /api/auth 503 देंगे
  await connectDB();

  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    if (!process.env.GEMINI_API_KEY) {
      console.warn(
        "⚠️  GEMINI_API_KEY is missing. AI features will be unavailable.",
      );
    }
  });
}

start();
