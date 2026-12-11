import { Router } from "express";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { validateQuizRequest } from "../middleware/validate.js";
import { createQuiz } from "../controllers/quizController.js";

const router = Router();

router.post("/", aiLimiter, validateQuizRequest, createQuiz);

export default router;
