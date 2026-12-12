import { toPublicUser } from "../models/User.js";
import { googleLogin, login, signup } from "../services/authService.js";

export async function postSignup(req, res, next) {
  try {
    const result = await signup(req.validated);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

export async function postLogin(req, res, next) {
  try {
    res.json(await login(req.validated));
  } catch (err) {
    next(err);
  }
}

export async function postGoogle(req, res, next) {
  try {
    const credential = req.body?.credential;
    res.json(await googleLogin({ credential }));
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res) {
  // requireAuth ने req.user भर दिया है
  res.json({ user: toPublicUser(req.user) });
}
