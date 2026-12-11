import { AppError } from "../utils/AppError.js";
import { MAX_TEXT_CHARS } from "../config/limits.js";

const MIN_TEXT_CHARS = 50;
const NOTE_MODES = ["short", "detailed"];
const LANGUAGES = ["english", "hindi"];
const QUIZ_DIFFICULTIES = ["easy", "medium", "hard"];
const QUIZ_COUNTS = [5, 10, 15];

/** सभी AI routes के लिए study text की common जाँच */
function validateStudyText(text) {
  if (typeof text !== "string" || text.trim().length < MIN_TEXT_CHARS) {
    return "Study material text is missing or too short.";
  }
  if (text.length > MAX_TEXT_CHARS) {
    return `Study material is too long. The maximum is ${MAX_TEXT_CHARS} characters.`;
  }
  return null;
}

export function validateNotesRequest(req, res, next) {
  const { text, mode, language = "english" } = req.body ?? {};

  const textError = validateStudyText(text);
  if (textError) return next(new AppError(textError, 400));

  if (!NOTE_MODES.includes(mode)) {
    return next(new AppError('Mode must be "short" or "detailed".', 400));
  }
  if (!LANGUAGES.includes(language)) {
    return next(new AppError('Language must be "english" or "hindi".', 400));
  }

  // Controller को सिर्फ validated, साफ data मिलता है
  req.validated = { text: text.trim(), mode, language };
  next();
}

export function validateQuizRequest(req, res, next) {
  const { text, difficulty, count, language = "english" } = req.body ?? {};

  const textError = validateStudyText(text);
  if (textError) return next(new AppError(textError, 400));

  if (!QUIZ_DIFFICULTIES.includes(difficulty)) {
    return next(
      new AppError('Difficulty must be "easy", "medium" or "hard".', 400),
    );
  }
  // Number only: "5" जैसा string accept नहीं होगा
  if (!QUIZ_COUNTS.includes(count)) {
    return next(new AppError("Count must be 5, 10 or 15.", 400));
  }
  if (!LANGUAGES.includes(language)) {
    return next(new AppError('Language must be "english" or "hindi".', 400));
  }

  req.validated = { text: text.trim(), difficulty, count, language };
  next();
}
