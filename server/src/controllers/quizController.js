import { generateQuiz } from "../services/quizService.js";

export async function createQuiz(req, res, next) {
  try {
    const { text, difficulty, count, language } = req.validated;
    const questions = await generateQuiz({
      text,
      difficulty,
      count,
      language,
    });
    res.json({
      questions,
      difficulty,
      language,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
