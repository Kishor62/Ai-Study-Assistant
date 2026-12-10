import { todayKey, formatMinutes } from "../utils/format";

// सारे keys एक जगह; prefix "asa_" ताकि दूसरी apps के data से टकराव न हो
const KEYS = {
  sessions: "asa_study_sessions",
  notes: "asa_notes",
  quizResults: "asa_quiz_results",
  activities: "asa_activities",
  dailyGoal: "asa_daily_goal",
};

const MAX_ACTIVITIES = 50;
export const DEFAULT_DAILY_GOAL = 120; // minutes

// ---------- Low-level helpers ----------
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback; // corrupted JSON या blocked storage
  }
}

function readArray(key) {
  const value = read(key, []);
  return Array.isArray(value) ? value : [];
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full या blocked
  }
}

// ---------- Study sessions ----------
export function getStudySessions() {
  return readArray(KEYS.sessions);
}

export function addStudySession({ subject, minutes }) {
  const session = {
    id: crypto.randomUUID(),
    subject,
    minutes,
    date: todayKey(),
    createdAt: new Date().toISOString(),
  };
  const ok = write(KEYS.sessions, [session, ...getStudySessions()]);
  if (ok) {
    addActivity({
      type: "study",
      title: `Studied ${subject} for ${formatMinutes(minutes)}`,
    });
  }
  return ok;
}

// ---------- Notes & quizzes (Phase 4 और 5 में इनमें data जुड़ेगा) ----------
export function getNotes() {
  return readArray(KEYS.notes);
}

/** Shape: { id, score, total, difficulty, createdAt } */
export function getQuizResults() {
  return readArray(KEYS.quizResults);
}

// ---------- Activity feed ----------
export function getActivities() {
  return readArray(KEYS.activities);
}

export function addActivity({ type, title }) {
  const activity = {
    id: crypto.randomUUID(),
    type, // 'study' | 'notes' | 'quiz' | 'planner'
    title,
    createdAt: new Date().toISOString(),
  };
  return write(
    KEYS.activities,
    [activity, ...getActivities()].slice(0, MAX_ACTIVITIES),
  );
}

// ---------- Daily goal ----------
export function getDailyGoal() {
  const goal = read(KEYS.dailyGoal, DEFAULT_DAILY_GOAL);
  return Number.isInteger(goal) && goal > 0 ? goal : DEFAULT_DAILY_GOAL;
}

export function setDailyGoal(minutes) {
  return write(KEYS.dailyGoal, minutes);
}
