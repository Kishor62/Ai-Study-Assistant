import { todayKey, formatMinutes } from "../utils/format";

// सारे keys एक जगह; prefix "asa_" ताकि दूसरी apps के data से टकराव न हो
const KEYS = {
  sessions: "asa_study_sessions",
  notes: "asa_notes",
  quizResults: "asa_quiz_results",
  activities: "asa_activities",
  dailyGoal: "asa_daily_goal",
  currentMaterial: "asa_current_material",
  notesGenerated: 'asa_notes_generated_count',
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

// ---------- Notes & quizzes ----------
export function getNotes() {
  return readArray(KEYS.notes);
}

/** Shape: { id, fileName, difficulty, score, total, topicBreakdown, createdAt } */
export function getQuizResults() {
  return readArray(KEYS.quizResults);
}

const MAX_QUIZ_RESULTS = 50;

/** Quiz result save करता है; सफल हो तो saved result लौटाता है, वरना null */
export function saveQuizResult({
  fileName,
  difficulty,
  score,
  total,
  topicBreakdown,
}) {
  const result = {
    id: crypto.randomUUID(),
    fileName,
    difficulty,
    score,
    total,
    topicBreakdown,
    createdAt: new Date().toISOString(),
  };
  const ok = write(
    KEYS.quizResults,
    [result, ...getQuizResults()].slice(0, MAX_QUIZ_RESULTS),
  );
  if (!ok) return null;

  addActivity({
    type: "quiz",
    title: `Scored ${score}/${total} on ${fileName} (${difficulty})`,
  });
  return result;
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
// ---------- Current study material (Notes, Quiz, Chat तीनों इसे इस्तेमाल करेंगे) ----------
/** Shape: { fileName, text, pages, characters, truncated, uploadedAt } */
export function getCurrentMaterial() {
  const material = read(KEYS.currentMaterial, null);
  return material && typeof material.text === "string" ? material : null;
}

export function saveCurrentMaterial(material) {
  return write(KEYS.currentMaterial, material);
}

export function clearCurrentMaterial() {
  try {
    localStorage.removeItem(KEYS.currentMaterial);
  } catch {
    // ignore
  }
}

// ---------- Saved notes ----------
const MAX_SAVED_NOTES = 20

export function getNotesGeneratedCount() {
  const count = read(KEYS.notesGenerated, 0)
  return Number.isInteger(count) && count >= 0 ? count : 0
}

/** Note save करता है; सफल हो तो saved note लौटाता है, वरना null */
export function saveNote({ fileName, mode, language, notes }) {
  const note = {
    id: crypto.randomUUID(),
    fileName,
    mode,
    language,
    notes,
    createdAt: new Date().toISOString(),
  }
  const ok = write(KEYS.notes, [note, ...getNotes()].slice(0, MAX_SAVED_NOTES))
  if (!ok) return null

  write(KEYS.notesGenerated, getNotesGeneratedCount() + 1)
  addActivity({ type: 'notes', title: `Generated ${mode} notes: ${notes.title}` })
  return note
}

export function deleteNote(id) {
  return write(
    KEYS.notes,
    getNotes().filter((note) => note.id !== id)
  )
}
