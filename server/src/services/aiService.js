import { getGeminiClient, GEMINI_MODEL } from "../config/gemini.js";
import { AppError } from "../utils/AppError.js";

/** Gemini की technical errors → user-friendly AppError */
function toAppError(err) {
  if (err instanceof AppError) return err;

  const status = err?.status;
  // पूरी detail सिर्फ server log में
  console.error("Gemini API error:", status, err?.message);

  if (status === 429) {
    return new AppError(
      "The AI is receiving too many requests right now. Please wait a minute and try again.",
      429,
    );
  }
  if (
    status === 401 ||
    status === 403 ||
    (status === 400 && /api key/i.test(err?.message))
  ) {
    return new AppError(
      "The AI service is not configured correctly. Please try again later.",
      502,
    );
  }
  if (status === 404) {
    return new AppError(
      "The configured AI model is not available. Please try again later.",
      502,
    );
  }
  if (status >= 500) {
    return new AppError(
      "The AI service is temporarily busy. Please try again shortly.",
      503,
    );
  }
  if (err?.name === "AbortError" || /time ?out/i.test(err?.message || "")) {
    return new AppError(
      "The AI took too long to respond. Try again, or upload a shorter document.",
      504,
    );
  }
  return new AppError("The AI request failed. Please try again.", 502);
}

/**
 * Gemini से schema के हिसाब से JSON लेता है.
 */
export async function generateStructured({
  systemInstruction,
  prompt,
  schema,
}) {
  const ai = getGeminiClient();

  let response;
  const MAX_ATTEMPTS = 3;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseJsonSchema: schema,
        },
      });
      break; // सफल हुआ, loop से बाहर
    } catch (err) {
      const retryable = err?.status === 500 || err?.status === 503;
      if (retryable && attempt < MAX_ATTEMPTS) {
        console.warn(
          `Gemini ${err.status}, retrying (attempt ${attempt + 1})...`,
        );
        await new Promise((resolve) => setTimeout(resolve, attempt * 2000)); // 2s, फिर 4s
        continue;
      }
      throw toAppError(err);
    }
  }

  const raw = response.text;
  if (!raw) {
    throw new AppError(
      "The AI returned an empty response. Please try again.",
      502,
    );
  }

  try {
    return JSON.parse(raw);
  } catch {
    console.error("AI returned invalid JSON:", raw.slice(0, 500));
    throw new AppError(
      "The AI returned an invalid response. Please try again.",
      502,
    );
  }
}
