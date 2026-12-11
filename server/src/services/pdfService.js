import pdfParse from "pdf-parse/lib/pdf-parse.js";
import { AppError } from "../utils/AppError.js";
import { PDF_MAX_PAGES, MAX_TEXT_CHARS } from "../config/limits.js";

const MIN_TEXT_CHARS = 50;

function cleanText(raw) {
  return raw
    .replace(/\r\n?/g, "\n") // Windows line endings → \n
    .replace(/[ \t]+/g, " ") // कई spaces → एक space
    .replace(/ *\n */g, "\n") // lines के आगे-पीछे के spaces हटाओ
    .replace(/\n{3,}/g, "\n\n") // 3+ खाली lines → 1 खाली line
    .trim();
}

export async function extractTextFromPdf(buffer) {
  let result;
  try {
    result = await pdfParse(buffer, { max: PDF_MAX_PAGES });
  } catch (err) {
    console.error("PDF parse failed:", err.message);
    throw new AppError(
      "Could not read this PDF. It may be password-protected or damaged.",
      422,
    );
  }

  const fullText = cleanText(result.text || "");

  if (fullText.length < MIN_TEXT_CHARS) {
    throw new AppError(
      "No readable text found. This PDF may contain scanned images. Please upload a text-based PDF.",
      422,
    );
  }

  /**
   * टूटे हुए text को पहचानता है (खासकर Hindi/Devanagari PDFs में).
   * संकेत:
   *  1. � (replacement char), private-use या control characters
   *  2. ऐसी lines जो किसी matra/चिह्न से शुरू हों: सही Unicode में ऐसा कभी नहीं होता
   */
  function assessTextQuality(text) {
    const badChars = (
      text.match(/[\uFFFD\uE000-\uF8FF\u0000-\u0008\u000E-\u001F]/g) || []
    ).length;

    const lines = text.split("\n").filter((line) => line.trim().length > 0);
    const orphanMarkLines = lines.filter((line) =>
      /^[\u0900-\u0903\u093A-\u094F\u0962\u0963]/.test(line.trim()),
    ).length;

    const badCharRatio = badChars / text.length;
    const orphanLineRatio =
      lines.length > 0 ? orphanMarkLines / lines.length : 0;

    return badCharRatio > 0.002 || orphanLineRatio > 0.05 ? "poor" : "good";
  }

  const tooManyPages = result.numpages > PDF_MAX_PAGES;
  const tooLong = fullText.length > MAX_TEXT_CHARS;
  const text = tooLong ? fullText.slice(0, MAX_TEXT_CHARS) : fullText;

  return {
    text,
    pages: result.numpages,
    characters: text.length,
    truncated: tooManyPages || tooLong,
    quality: assessTextQuality(text),
  };
}
