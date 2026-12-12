import { Router } from "express";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { validateChatRequest } from "../middleware/validate.js";
import { createChatReply } from "../controllers/chatController.js";

const router = Router();

router.post("/", aiLimiter, validateChatRequest, createChatReply);

export default router;
