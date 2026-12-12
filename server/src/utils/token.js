import jwt from "jsonwebtoken";
import { AppError } from "./AppError.js";

const TOKEN_EXPIRY = "7d";
const MIN_SECRET_LENGTH = 32;
const UNAVAILABLE = "Sign-in is temporarily unavailable.";

/** JWT_SECRET missing या 32 chars से छोटा हो तो auth बंद रहता है */
export function isTokenConfigured() {
  const secret = process.env.JWT_SECRET;
  return typeof secret === "string" && secret.length >= MIN_SECRET_LENGTH;
}

export function signToken(user) {
  if (!isTokenConfigured()) throw new AppError(UNAVAILABLE, 503);

  return jwt.sign(
    { sub: String(user._id ?? user.id) },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY },
  );
}

export function verifyToken(token) {
  if (!isTokenConfigured()) throw new AppError(UNAVAILABLE, 503);

  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Your session has expired. Please sign in again.", 401);
  }
}
