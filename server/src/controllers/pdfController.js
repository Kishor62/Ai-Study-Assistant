import { extractTextFromPdf } from "../services/pdfService.js";

export async function extractPdf(req, res, next) {
  try {
    const result = await extractTextFromPdf(req.file.buffer);
    res.json(result);
  } catch (err) {
    next(err); // errorHandler तक भेजो
  }
}
