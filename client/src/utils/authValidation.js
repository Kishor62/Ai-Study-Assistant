// Backend (server/src/middleware/validate.js) जैसे ही rules — ताकि inline
// errors वही हों जो server देता है.
export const NAME_MAX = 60;
export const EMAIL_MAX = 254;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(value) {
  const name = (value ?? "").trim();
  if (!name) return "Name is required.";
  if (name.length > NAME_MAX) return `Keep it under ${NAME_MAX} characters.`;
  return null;
}

export function validateEmail(value) {
  const email = (value ?? "").trim();
  if (!email) return "Email is required.";
  if (email.length > EMAIL_MAX)
    return `Email must be at most ${EMAIL_MAX} characters.`;
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  return null;
}

export function validatePassword(value) {
  const password = value ?? "";
  if (!password) return "Password is required.";
  if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
    return `Password must be ${PASSWORD_MIN}–${PASSWORD_MAX} characters long.`;
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Use at least one letter and one number.";
  }
  return null;
}

/** Login में सिर्फ presence चाहिए — नया password नहीं बन रहा */
export function validateLoginPassword(value) {
  return (value ?? "").length === 0 ? "Password is required." : null;
}
