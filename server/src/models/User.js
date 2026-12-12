import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254,
  },
  // select: false — साफ़ माँगे बिना passwordHash कभी load नहीं होता
  passwordHash: { type: String, select: false },
  // Google-only users का passwordHash नहीं होता
  googleId: { type: String, unique: true, sparse: true },
  avatar: { type: String, default: null },
  createdAt: { type: Date, default: Date.now },
});

export const User = mongoose.models.User ?? mongoose.model("User", userSchema);

/** API को सिर्फ यही shape जाता है — passwordHash कभी नहीं */
export function toPublicUser(user) {
  return {
    id: String(user._id ?? user.id),
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? null,
  };
}
