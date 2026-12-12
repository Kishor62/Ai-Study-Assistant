import { generateStructured } from "./aiService.js";
import { AppError } from "../utils/AppError.js";
import {
  CHAT_SCHEMA,
  CHAT_SYSTEM_INSTRUCTION,
  buildChatPrompt,
} from "../prompts/chatPrompt.js";

const MAX_ANSWER_CHARS = 6000;
const MAX_FOLLOW_UPS = 3;
const MAX_FOLLOW_UP_CHARS = 150;

function cleanString(value, maxLength = 1000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/**
 * AI का output भी "user input" जैसा ही है: उस पर आँख बंद करके भरोसा नहीं करते.
 * खाली answer या गलत types यहाँ साफ होते हैं.
 */
function sanitizeChat(data) {
  const answer = cleanString(data?.answer, MAX_ANSWER_CHARS);
  if (!answer) {
    throw new AppError(
      "The AI could not answer that question. Please try again.",
      502,
    );
  }

  const followUps = (Array.isArray(data?.followUps) ? data.followUps : [])
    .map((question) => cleanString(question, MAX_FOLLOW_UP_CHARS))
    .filter(Boolean)
    .slice(0, MAX_FOLLOW_UPS);

  return { answer, followUps };
}

export async function generateChatReply({
  material,
  history,
  message,
  mode,
  language,
}) {
  const result = await generateStructured({
    systemInstruction: CHAT_SYSTEM_INSTRUCTION,
    prompt: buildChatPrompt({ material, history, message, mode, language }),
    schema: CHAT_SCHEMA,
  });
  return sanitizeChat(result);
}
