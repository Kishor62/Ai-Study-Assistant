import { Router } from "express";
import { uploadLimiter } from "../middleware/rateLimiter.js";
import { uploadPdf, verifyPdfSignature } from "../middleware/upload.js";
import { extractPdf } from "../controllers/pdfController.js";

const router = Router();

// Middleware chain: बाएँ से दाएँ, एक-एक करके चलते हैं
router.post(
  "/extract",
  uploadLimiter,
  uploadPdf,
  verifyPdfSignature,
  extractPdf,
);

export default router;
