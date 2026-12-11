import { generateStructured } from "./aiService.js";
import { AppError } from "../utils/AppError.js";
import {
  QUIZ_SCHEMA,
  QUIZ_SYSTEM_INSTRUCTION,
  buildQuizPrompt,
} from "../prompts/quizPrompt.js";

function cleanString(value, maxLength = 1000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/**
 * एक question को जाँच कर साफ करता है.
 * गलत हो तो null लौटाता है, ताकि उसे list से हटा दें.
 */
function cleanQuestion(raw) {
  const question = cleanString(raw?.question, 500);
  const explanation = cleanString(raw?.explanation, 400);
  const topic = cleanString(raw?.topic, 100);
  const correctIndex = raw?.correctIndex;

  const options = (Array.isArray(raw?.options) ? raw.options : [])
    .map((option) => cleanString(option, 200))
    .filter(Boolean);

  if (!question || options.length !== 4) return null;
  if (!Number.isInteger(correctIndex) || correctIndex < 0 || correctIndex > 3) {
    return null;
  }

  // एक जैसे options (case/space की गलती छोड़कर) = खराब question
  const uniqueOptions = new Set(options.map((option) => option.toLowerCase()));
  if (uniqueOptions.size !== 4) return null;

  return { question, options, correctIndex, explanation, topic };
}

/**
 * Fisher-Yates shuffle. AI अक्सर सही जवाब पहली position में रख देता है,
 * इसलिए options को हिलाना ज़रूरी है — और correctIndex को भी साथ हिलाना पड़ता है.
 */
function shuffleOptions(options, correctIndex) {
  const shuffled = [...options];
  let newIndex = correctIndex;

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];

    // जो भी index बदला, उसे track करो
    if (newIndex === i) newIndex = j;
    else if (newIndex === j) newIndex = i;
  }

  return { options: shuffled, correctIndex: newIndex };
}

/** AI का output भी "user input" जैसा है: उस पर आँख बंद करके भरोसा नहीं करते. */
function sanitizeQuiz(data, requestedCount) {
  const questions = (Array.isArray(data?.questions) ? data.questions : [])
    .map(cleanQuestion)
    .filter(Boolean)
    .slice(0, requestedCount)
    .map((item) => {
      const { options, correctIndex } = shuffleOptions(
        item.options,
        item.correctIndex,
      );
      return { ...item, options, correctIndex };
    });

  // आधे से भी कम सवाल बचे तो quiz बेकार है
  if (questions.length * 2 < requestedCount) {
    throw new AppError(
      "The AI could not create a good quiz from this material. Please try again, or upload a clearer PDF.",
      502,
    );
  }

  return questions;
}

export async function generateQuiz({ text, difficulty, count, language }) {
  const result = await generateStructured({
    systemInstruction: QUIZ_SYSTEM_INSTRUCTION,
    prompt: buildQuizPrompt({ text, difficulty, count, language }),
    schema: QUIZ_SCHEMA,
  });
  return sanitizeQuiz(result, count);
}
