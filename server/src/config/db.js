import mongoose from "mongoose";

let connected = false;

/** Auth routes इसी से तय करते हैं कि sign-in उपलब्ध है या नहीं */
export function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}

/**
 * MongoDB से connect करता है.
 * Fail होने पर server बंद नहीं होता: बाकी सारे routes चलते रहते हैं,
 * सिर्फ auth routes 503 "Sign-in is temporarily unavailable." देंगे.
 */
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn(
      "⚠️  MONGODB_URI is missing. Sign-in is unavailable; every other feature keeps working.",
    );
    return false;
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    connected = true;
    console.log("✅ MongoDB connected");
    return true;
  } catch (err) {
    connected = false;
    console.warn(
      `⚠️  MongoDB connection failed (${err.message}). Sign-in is unavailable; every other feature keeps working.`,
    );
    return false;
  }
}
