import multer from "multer";
import { AppError } from "../utils/AppError.js";
import { PDF_MAX_SIZE_BYTES } from "../config/limits.js";

const ALLOWED_MIME_TYPES = ["application/pdf", "application/x-pdf"];

const upload = multer({
  storage: multer.memoryStorage(), // disk पर save नहीं, सिर्फ RAM में
  limits: {
    fileSize: PDF_MAX_SIZE_BYTES,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      return cb(new AppError("Only PDF files are allowed.", 400));
    }
    cb(null, true);
  },
});

// Frontend "pdf" नाम के field में file भेजेगा
export const uploadPdf = upload.single("pdf");


 
export function verifyPdfSignature(req, res, next) {
  if (!req.file) {
    return next(
      new AppError(
        'No file uploaded. Please attach a PDF in the "pdf" field.',
        400,
      ),
    );
  }

  const header = req.file.buffer.subarray(0, 1024);
  if (!header.includes("%PDF-")) {
    return next(new AppError("This file is not a valid PDF.", 400));
  }

  next();
}
