import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { AppError } from "../utils/AppError.js";
import { isDbConnected } from "../config/db.js";
import { User, toPublicUser } from "../models/User.js";
import { isTokenConfigured, signToken } from "../utils/token.js";

const BCRYPT_COST = 12;
const UNAVAILABLE = "Sign-in is temporarily unavailable.";
const INVALID_CREDENTIALS = "Invalid email or password";
const EMAIL_TAKEN =
  "This email is already registered. Try signing in instead.";
const DUPLICATE_KEY = 11000;

/** DB या JWT configured नहीं है तो पूरा auth बंद — 503 */
function assertAuthReady() {
  if (!isDbConnected() || !isTokenConfigured()) {
    throw new AppError(UNAVAILABLE, 503);
  }
}

function authResult(user) {
  return { token: signToken(user), user: toPublicUser(user) };
}

function isDuplicateKeyError(err) {
  return err?.code === DUPLICATE_KEY;
}

export async function signup({ name, email, password }) {
  assertAuthReady();

  const existing = await User.findOne({ email });
  if (existing) throw new AppError(EMAIL_TAKEN, 409);

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const user = await User.create({ name, email, passwordHash });
    return authResult(user);
  } catch (err) {
    // दो requests साथ आईं तो unique index बचाता है
    if (isDuplicateKeyError(err)) throw new AppError(EMAIL_TAKEN, 409);
    throw err;
  }
}

export async function login({ email, password }) {
  assertAuthReady();

  // passwordHash select: false है, इसलिए साफ़ माँगना पड़ता है
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user) throw new AppError(INVALID_CREDENTIALS, 401);

  if (!user.passwordHash) {
    // Google-only account: यहाँ password check हो ही नहीं सकता
    if (user.googleId) throw new AppError("This account uses Google sign-in.", 400);
    throw new AppError(INVALID_CREDENTIALS, 401);
  }

  const matches = await bcrypt.compare(password, user.passwordHash);
  if (!matches) throw new AppError(INVALID_CREDENTIALS, 401);

  return authResult(user);
}

export async function googleLogin({ credential }) {
  assertAuthReady();

  if (typeof credential !== "string" || credential.trim().length === 0) {
    throw new AppError("Google credential is required.", 400);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) throw new AppError("Google sign-in is not configured.", 503);

  let payload;
  try {
    const client = new OAuth2Client(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential.trim(),
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError(
      "Could not verify your Google sign-in. Please try again.",
      401,
    );
  }

  if (!payload?.email || !payload.email_verified) {
    throw new AppError("Your Google account email is not verified.", 401);
  }

  const email = payload.email.trim().toLowerCase();
  const googleId = payload.sub || null;

  // 1) googleId से, 2) फिर email से (और googleId link करो), 3) वरना नया user
  let user = googleId ? await User.findOne({ googleId }) : null;

  if (!user) {
    user = await User.findOne({ email });
    if (user) {
      if (!user.googleId && googleId) user.googleId = googleId;
      if (!user.avatar && payload.picture) user.avatar = payload.picture;
      await user.save();
    }
  }

  if (!user) {
    const name = (payload.name || email.split("@")[0] || "Student")
      .trim()
      .slice(0, 60);

    try {
      user = await User.create({
        name: name || "Student",
        email,
        googleId,
        avatar: payload.picture || null,
      });
    } catch (err) {
      if (!isDuplicateKeyError(err)) throw err;
      user = await User.findOne({ email });
      if (!user) {
        throw new AppError(
          "Could not sign you in with Google. Please try again.",
          500,
        );
      }
    }
  }

  return authResult(user);
}
