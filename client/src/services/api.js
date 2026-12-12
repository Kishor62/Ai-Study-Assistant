import { getAuthToken } from "./storage";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

/**
 * सभी backend calls इसी से होंगी: timeout, network errors और
 * server के { error } messages एक ही जगह handle होते हैं.
 */
async function request(path, { timeout = 90000, ...options } = {}) {
  const token = getAuthToken();
  const headers = { ...(options.headers ?? {}) };
  // Signed in हो तो हर request के साथ token जाता है
  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      signal: AbortSignal.timeout(timeout),
    });
  } catch (err) {
    if (err.name === "TimeoutError") {
      throw new Error("The server took too long to respond. Please try again.");
    }
    throw new Error(
      "Cannot reach the server. Check your connection or try again in a minute.",
    );
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Response JSON नहीं था
  }

  if (!res.ok) {
    const error = new Error(
      data?.error || `Request failed with status ${res.status}.`,
    );
    // 401 (token गलत) और 429/503 अलग पहचानने के लिए
    error.status = res.status;
    throw error;
  }
  return data;
}

export async function checkHealth() {
  try {
    await request("/api/health", { timeout: 60000 });
    return true;
  } catch {
    return false;
  }
}

export async function extractPdfText(file) {
  const formData = new FormData();
  formData.append("pdf", file); // field name backend के upload.single('pdf') से match होना चाहिए
  return request("/api/pdf/extract", { method: "POST", body: formData });
}

export async function generateNotes({ text, mode, language }) {
  return request('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode, language }),
    timeout: 120000, // AI को समय लग सकता है
  })
}

export async function sendChatMessage({ message, history, material, mode, language }) {
  return request("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // backend सिर्फ आखिरी 10 messages लेता है, इसलिए वही भेजो
    body: JSON.stringify({
      message,
      history: (history ?? []).slice(-10),
      material,
      mode,
      language,
    }),
    timeout: 120000, // AI को समय लग सकता है
  })
}

export async function generateQuiz({ text, difficulty, count, language }) {
  return request("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // count number ही भेजना है; backend string ("5") reject करता है
    body: JSON.stringify({ text, difficulty, count, language }),
    timeout: 120000, // AI को समय लग सकता है
  })
}
// ---------- Auth ----------
export async function signup({ name, email, password }) {
  return request("/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
    timeout: 60000, // bcrypt cost 12 थोड़ा समय लेता है
  })
}

export async function login({ email, password }) {
  return request("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
    timeout: 60000,
  })
}

export async function googleLogin(credential) {
  return request("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
    timeout: 60000,
  })
}

export async function fetchMe(token) {
  const bearer = token || getAuthToken()
  return request("/api/auth/me", {
    method: "GET",
    headers: bearer ? { Authorization: `Bearer ${bearer}` } : {},
    timeout: 60000,
  })
}
