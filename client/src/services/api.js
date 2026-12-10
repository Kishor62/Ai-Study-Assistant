export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

/**
 * Backend चल रहा है या नहीं, यह check करता है.
 * Render का free server सोया हो तो जागने में ~50s लगते हैं, इसलिए 60s timeout.
 */
export async function checkHealth() {
  try {
    const res = await fetch(`${API_URL}/api/health`, {
      signal: AbortSignal.timeout(60000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
