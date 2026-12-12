import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";
import { User } from "../models/User.js";
import { isDbConnected } from "../config/db.js";
import { verifyToken } from "../utils/token.js";

const UNAVAILABLE = "Sign-in is temporarily unavailable.";

/** "Authorization: Bearer <token>" से token; कुछ नहीं तो null */
function readBearerToken(req) {
  const header = req.headers.authorization;
  if (typeof header !== "string") return null;

  const [scheme, token] = header.trim().split(/\s+/);
  if (!token || scheme.toLowerCase() !== "bearer") return null;
  return token;
}

/** Token नहीं है तो null; token गलत है तो 401 */
async function resolveUser(req) {
  const token = readBearerToken(req);
  if (!token) return null;

  // DB बंद है तो session restore नहीं हो सकता
  if (!isDbConnected()) throw new AppError(UNAVAILABLE, 503);

  const payload = verifyToken(token);
  const userId = payload?.sub;
  if (!userId || !mongoose.isValidObjectId(userId)) {
    throw new AppError("Your session is no longer valid. Please sign in again.", 401);
  }

  return User.findById(userId);
}

export async function requireAuth(req, res, next) {
  try {
    const user = await resolveUser(req);
    if (!user) throw new AppError("Please sign in to continue.", 401);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Routes public रहते हैं; token सही हो तो req.user मिल जाता है, वरना guest. */
export async function optionalAuth(req, res, next) {
  try {
    req.user = await resolveUser(req);
  } catch {
    req.user = null; // गलत token = guest, request fail नहीं होती
  }
  next();
}
