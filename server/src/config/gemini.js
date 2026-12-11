import { GoogleGenAI } from "@google/genai";
import { AppError } from "../utils/AppError.js";

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash";

let client = null;

/**
 * Client एक ही बार बनता है और फिर reuse होता है ("lazy singleton").
 * Key न हो तो server crash नहीं होता; सिर्फ AI routes साफ error देते हैं.
 */
export function getGeminiClient() {
  if (!process.env.GEMINI_API_KEY) {
    throw new AppError("AI service is not configured on the server.", 503);
  }
  if (!client) {
    client = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { timeout: 90000 }, // 90 seconds
    });
  }
  return client;
}
