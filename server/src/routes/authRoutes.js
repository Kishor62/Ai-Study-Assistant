import { Router } from "express";
import { authLimiter } from "../middleware/rateLimiter.js";
import { validateLogin, validateSignup } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import {
  getMe,
  postGoogle,
  postLogin,
  postSignup,
} from "../controllers/authController.js";

const router = Router();

// Brute force से बचाव: सभी /api/auth routes पर सख्त limit
router.use(authLimiter);

router.post("/signup", validateSignup, postSignup);
router.post("/login", validateLogin, postLogin);
router.post("/google", postGoogle);
router.get("/me", requireAuth, getMe);

export default router;
