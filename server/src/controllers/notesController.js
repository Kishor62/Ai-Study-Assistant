import { generateNotes } from "../services/notesService.js";

export async function createNotes(req, res, next) {
  try {
    const { text, mode, language } = req.validated;
    const notes = await generateNotes({ text, mode, language });
    res.json({
      notes,
      mode,
      language,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
