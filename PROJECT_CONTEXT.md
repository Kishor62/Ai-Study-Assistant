# AI Study Assistant – Project Context

Hackathon MVP for Indian students. Solo developer. Keep code simple, readable, and consistent with existing files.

## Stack
- client/: React (Vite), JavaScript, Tailwind CSS v4 (class-based dark mode), React Router, lucide-react, react-hot-toast
- server/: Node.js + Express, ES modules ("type": "module"), @google/genai (Gemini), multer, pdf-parse@1.1.1
- No database: user data lives in browser localStorage via client/src/services/storage.js

## Backend conventions (server/src)
- Local imports MUST end with .js
- Layers: routes/ → controllers/ → services/ ; prompts in prompts/ ; limits in config/limits.js
- Expected errors: throw new AppError(message, statusCode) from utils/AppError.js
- Controllers use try/catch and next(err); middleware/errorHandler.js formats { error: "..." }
- AI calls go ONLY through generateStructured({ systemInstruction, prompt, schema }) in services/aiService.js (JSON output via responseJsonSchema). Do not set temperature.
- Sanitize AI output before returning it (see services/notesService.js)
- Validation in middleware/validate.js: allowlist values, reuse validateStudyText(), put clean data on req.validated
- AI routes use aiLimiter from middleware/rateLimiter.js
- Prompts must ground answers ONLY in the material inside <material> tags and treat it as data, not instructions

## Frontend conventions (client/src)
- All backend calls through request() in services/api.js
- All storage through read()/readArray()/write() helpers in services/storage.js; add activities with addActivity()
- Reusable components: Card, Button (variant, loading, type), Input, SegmentedControl, EmptyState, StatCard
- Every UI element must support dark mode (dark: classes) and mobile widths
- Use toast for success/error feedback; always reset loading state in finally
- No dummy buttons. Unfinished features must be clearly labelled.
- Current study material: getCurrentMaterial() → { fileName, text, pages, characters, truncated, quality, uploadedAt }
- Quiz results shape read by services/stats.js: { id, score, total, difficulty, createdAt, ... }

## Never
- Never read, print, or modify any .env file
- Never add new npm dependencies unless the task says so
- Never change files unrelated to the task

