import { AppError } from "../utils/AppError.js";
import { MAX_TEXT_CHARS } from "../config/limits.js";

const MIN_TEXT_CHARS = 50;
const NOTE_MODES = ["short", "detailed"];
const LANGUAGES = ["english", "hindi"];
const QUIZ_DIFFICULTIES = ["easy", "medium", "hard"];
const QUIZ_COUNTS = [5, 10, 15];
const CHAT_MODES = ["simple", "steps"];
const CHAT_LANGUAGES = ["english", "hindi", "hinglish"];
const CHAT_MESSAGE_MAX_CHARS = 2000;
const CHAT_HISTORY_MAX_ITEMS = 10;
const CHAT_HISTORY_TEXT_MAX_CHARS = 4000;
const AUTH_NAME_MAX_CHARS = 60;
const AUTH_EMAIL_MAX_CHARS = 254;
const AUTH_PASSWORD_MIN_CHARS = 8;
const AUTH_PASSWORD_MAX_CHARS = 72;
// सिर्फ format जाँच: कोई space नहीं, एक @, बाद में dot
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

export function validateChatRequest(req, res, next) {
  const {
    message,
    history: rawHistory,
    material = null,
    mode,
    language = "english",
  } = req.body ?? {};
  const history = rawHistory ?? []; // history optional है

  if (typeof message !== "string" || message.trim().length === 0) {
    return next(new AppError("Message is required.", 400));
  }
  const cleanMessage = message.trim();
  if (cleanMessage.length > CHAT_MESSAGE_MAX_CHARS) {
    return next(
      new AppError(
        `Message is too long. The maximum is ${CHAT_MESSAGE_MAX_CHARS} characters.`,
        400,
      ),
    );
  }

  if (!Array.isArray(history)) {
    return next(new AppError("History must be an array of messages.", 400));
  }
  if (history.length > CHAT_HISTORY_MAX_ITEMS) {
    return next(
      new AppError(
        `History can contain at most ${CHAT_HISTORY_MAX_ITEMS} messages.`,
        400,
      ),
    );
  }

  const cleanHistory = [];
  for (const item of history) {
    const role = item?.role;
    if (role !== "user" && role !== "assistant") {
      return next(
        new AppError('Each history item needs role "user" or "assistant".', 400),
      );
    }
    if (typeof item?.text !== "string" || item.text.trim().length === 0) {
      return next(new AppError("Each history item needs text.", 400));
    }
    const text = item.text.trim();
    if (text.length > CHAT_HISTORY_TEXT_MAX_CHARS) {
      return next(
        new AppError(
          `Each history message must be at most ${CHAT_HISTORY_TEXT_MAX_CHARS} characters.`,
          400,
        ),
      );
    }
    cleanHistory.push({ role, text });
  }

  // Material optional है; अगर भेजा गया है तो notes/quiz जैसी ही जाँच
  let cleanMaterial = null;
  if (material !== null && material !== undefined) {
    const materialError = validateStudyText(material);
    if (materialError) return next(new AppError(materialError, 400));
    cleanMaterial = material.trim();
  }

  if (!CHAT_MODES.includes(mode)) {
    return next(
      new AppError('Mode must be "simple" or "steps".', 400),
    );
  }
  if (!CHAT_LANGUAGES.includes(language)) {
    return next(
      new AppError(
        'Language must be "english", "hindi" or "hinglish".',
        400,
      ),
    );
  }

  req.validated = {
    message: cleanMessage,
    history: cleanHistory,
    material: cleanMaterial,
    mode,
    language,
  };
  next();
}

/** Email: format + length. Clean value (trim + lowercase) ही आगे जाता है. */
function validateEmailValue(email) {
  if (typeof email !== "string" || email.trim().length === 0) {
    return "Email is required.";
  }
  const clean = email.trim();
  if (clean.length > AUTH_EMAIL_MAX_CHARS) {
    return `Email must be at most ${AUTH_EMAIL_MAX_CHARS} characters.`;
  }
  if (!EMAIL_PATTERN.test(clean)) {
    return "Enter a valid email address.";
  }
  return null;
}

export function validateSignup(req, res, next) {
  const { name, email, password } = req.body ?? {};

  if (typeof name !== "string" || name.trim().length === 0) {
    return next(new AppError("Name is required.", 400));
  }
  const cleanName = name.trim();
  if (cleanName.length > AUTH_NAME_MAX_CHARS) {
    return next(
      new AppError(
        `Name must be at most ${AUTH_NAME_MAX_CHARS} characters.`,
        400,
      ),
    );
  }

  const emailError = validateEmailValue(email);
  if (emailError) return next(new AppError(emailError, 400));

  if (typeof password !== "string") {
    return next(new AppError("Password is required.", 400));
  }
  if (
    password.length < AUTH_PASSWORD_MIN_CHARS ||
    password.length > AUTH_PASSWORD_MAX_CHARS
  ) {
    return next(
      new AppError(
        `Password must be ${AUTH_PASSWORD_MIN_CHARS}–${AUTH_PASSWORD_MAX_CHARS} characters long.`,
        400,
      ),
    );
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return next(
      new AppError(
        "Password must include at least one letter and one number.",
        400,
      ),
    );
  }

  req.validated = {
    name: cleanName,
    email: email.trim().toLowerCase(),
    password,
  };
  next();
}

export function validateLogin(req, res, next) {
  const { email, password } = req.body ?? {};

  const emailError = validateEmailValue(email);
  if (emailError) return next(new AppError(emailError, 400));

  if (typeof password !== "string" || password.length === 0) {
    return next(new AppError("Password is required.", 400));
  }

  req.validated = { email: email.trim().toLowerCase(), password };
  next();
}
