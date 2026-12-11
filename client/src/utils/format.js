/** 135 → "2 h 15 min" */
export function formatMinutes(total) {
  if (!total) return "0 min";
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
}

/** आज की local date "YYYY-MM-DD" format में (en-CA locale यही format देता है) */
export function todayKey(date = new Date()) {
  return date.toLocaleDateString("en-CA");
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** ISO time → "5 minutes ago", "yesterday" */
export function timeAgo(isoString) {
  const diffSec = Math.round(
    (new Date(isoString).getTime() - Date.now()) / 1000,
  );
  const abs = Math.abs(diffSec);
  if (abs < 60) return "just now";
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  return rtf.format(Math.round(diffSec / 86400), "day");
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
