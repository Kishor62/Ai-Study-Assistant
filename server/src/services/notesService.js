import { generateStructured } from "./aiService.js";
import { AppError } from "../utils/AppError.js";
import {
  NOTES_SCHEMA,
  NOTES_SYSTEM_INSTRUCTION,
  buildNotesPrompt,
} from "../prompts/notesPrompt.js";

function cleanString(value, maxLength = 1000) {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

/**
 * AI का output भी "user input" जैसा ही है: उस पर आँख बंद करके भरोसा नहीं करते.
 * गलत types, खाली sections वगैरह यहाँ साफ होते हैं.
 */
function sanitizeNotes(data) {
  const sections = (Array.isArray(data?.sections) ? data.sections : [])
    .map((section) => ({
      heading: cleanString(section?.heading, 200),
      points: (Array.isArray(section?.points) ? section.points : [])
        .map((point) => cleanString(point))
        .filter(Boolean),
    }))
    .filter((section) => section.heading && section.points.length > 0);

  const keyTopics = (Array.isArray(data?.keyTopics) ? data.keyTopics : [])
    .map((topic) => ({
      name: cleanString(topic?.name, 200),
      why: cleanString(topic?.why, 500),
    }))
    .filter((topic) => topic.name);

  if (sections.length === 0) {
    throw new AppError(
      "The AI could not create notes from this material. Please try again or use a different PDF.",
      502,
    );
  }

  return {
    title: cleanString(data?.title, 200) || "Study Notes",
    summary: cleanString(data?.summary, 1500),
    sections,
    keyTopics,
  };
}

export async function generateNotes({ text, mode, language }) {
  const result = await generateStructured({
    systemInstruction: NOTES_SYSTEM_INSTRUCTION,
    prompt: buildNotesPrompt({ text, mode, language }),
    schema: NOTES_SCHEMA,
  });
  return sanitizeNotes(result);
}
