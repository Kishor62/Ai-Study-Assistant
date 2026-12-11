import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import pdfRoutes from "./routes/pdfRoutes.js";
import notesRoutes from "./routes/notesRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import { apiLimiter } from "./middleware/rateLimiter.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Render जैसे hosts proxy के पीछे चलते हैं; असली user IP पाने के लिए ज़रूरी
// (वरना rate limiter सभी users को एक ही user मानेगा)
app.set("trust proxy", 1);

// --- Security & parsing ---
app.use(helmet());
app.use(cors({ origin: CLIENT_URL }));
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

// --- 404 + error handler (हमेशा सबसे आखिर में) ---
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  if (!process.env.GEMINI_API_KEY) {
    console.warn(
      "⚠️  GEMINI_API_KEY is missing. AI features will be unavailable.",
    );
  }
});
