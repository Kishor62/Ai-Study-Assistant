import rateLimit from "express-rate-limit";

const baseOptions = {
  standardHeaders: "draft-7",
  legacyHeaders: false,
};

// सभी API routes के लिए
export const apiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 200,
  message: { error: "Too many requests. Please try again in a few minutes." },
});

// PDF upload भारी काम है, इसलिए सख्त limit
export const uploadLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { error: "Too many uploads. Please wait 15 minutes and try again." },
});

// AI calls महँगी हैं और free quota सीमित है
export const aiLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: 'You have made many AI requests. Please wait a few minutes and try again.' },
})
// Auth routes: brute force और password guessing से बचाव
export const authLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  message: {
    error: "Too many sign-in attempts. Please wait 15 minutes and try again.",
  },
})
