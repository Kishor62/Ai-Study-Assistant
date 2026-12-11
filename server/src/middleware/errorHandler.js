import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { PDF_MAX_SIZE_MB } from "../config/limits.js";

export function notFound(req, res) {
  res
    .status(404)
    .json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Express इसे error handler तभी मानता है जब इसमें 4 parameters हों
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Multer की अपनी errors (file बहुत बड़ी, गलत field name...)
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(413)
        .json({
          error: `File is too large. Maximum size is ${PDF_MAX_SIZE_MB} MB.`,
        });
    }
    return res
      .status(400)
      .json({
        error:
          'Upload failed. Please upload a single PDF file in the "pdf" field.',
      });
  }

  // हमारी expected errors: message दिखाना safe है
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  // express.json() की errors
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request is too large." });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }

  // Unexpected: पूरी detail सिर्फ server log में, user को generic message
  console.error("Unexpected error:", err);
  res
    .status(500)
    .json({ error: "Something went wrong on the server. Please try again." });
}
