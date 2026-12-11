import { Router } from "express";
import { aiLimiter } from "../middleware/rateLimiter.js";
import { validateNotesRequest } from "../middleware/validate.js";
import { createNotes } from "../controllers/notesController.js";

const router = Router();

router.post("/", aiLimiter, validateNotesRequest, createNotes);

export default router;
