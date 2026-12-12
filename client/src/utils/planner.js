import { todayKey } from "./format";

export const PRIORITIES = ["low", "medium", "high"];
export const PRIORITY_LABELS = { low: "Low", medium: "Medium", high: "High" };

// Sorting के लिए छोटा rank: high पहले
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export const FILTERS = [
  { value: "today", label: "Today" },
  { value: "upcoming", label: "Upcoming" },
  { value: "overdue", label: "Overdue" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All" },
];

/**
 * "YYYY-MM-DD" → local Date.
 * new Date("2026-03-12") UTC मानता है और IST में एक दिन पीछे चला जाता है,
 * इसलिए हम खुद parse करते हैं.
 */
function parseDateKey(key) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** from से to तक कितने दिन (to बाद में हो तो positive) */
export function daysBetween(fromKey, toKey) {
  const from = parseDateKey(fromKey);
  const to = parseDateKey(toKey);
  return Math.round((to.getTime() - from.getTime()) / 86400000);
}

/** "Today" | "Tomorrow" | "Overdue by 2 days" | "12 Mar 2026" */
export function dueDateLabel(dueDate, today = todayKey()) {
  if (!dueDate) return "No due date";

  const diff = daysBetween(today, dueDate);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Overdue by 1 day";
  if (diff < 0) return `Overdue by ${Math.abs(diff)} days`;

  return parseDateKey(dueDate).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** YYYY-MM-DD keys alphabetically भी सही compare होते हैं, इसलिए string compare काफी है */
export function getTaskStatus(task, today = todayKey()) {
  if (task.done) return "completed";
  if (!task.dueDate) return "upcoming";
  if (task.dueDate < today) return "overdue";
  if (task.dueDate === today) return "today";
  return "upcoming";
}

export function matchesFilter(task, filter, today = todayKey()) {
  return filter === "all" ? true : getTaskStatus(task, today) === filter;
}

/** due date पहले, फिर priority (high → low), फिर जो पहले बना */
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.dueDate !== b.dueDate) return a.dueDate < b.dueDate ? -1 : 1;
    const byPriority =
      (PRIORITY_RANK[a.priority] ?? 3) - (PRIORITY_RANK[b.priority] ?? 3);
    if (byPriority !== 0) return byPriority;
    return a.createdAt < b.createdAt ? -1 : 1;
  });
}

/** Filter tabs के counts */
export function countByFilter(tasks, today = todayKey()) {
  const counts = {
    today: 0,
    upcoming: 0,
    overdue: 0,
    completed: 0,
    all: tasks.length,
  };
  for (const task of tasks) {
    const status = getTaskStatus(task, today);
    if (counts[status] !== undefined) counts[status] += 1;
  }
  return counts;
}

/** Task आज complete हुआ? (completedAt ISO timestamp है, dueDate local key) */
export function isCompletedToday(task, today = todayKey()) {
  if (!task.done || !task.completedAt) return false;
  return todayKey(new Date(task.completedAt)) === today;
}

/** आज या उससे पहले due और अभी बाकी (dashboard card के लिए) */
export function isDueOrOverdue(task, today = todayKey()) {
  return !task.done && Boolean(task.dueDate) && task.dueDate <= today;
}
