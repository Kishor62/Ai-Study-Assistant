import {
  getStudySessions,
  getNotesGeneratedCount,
  getQuizResults,
  getActivities,
  getDailyGoal,
  getTasks,
} from "./storage";
import { todayKey } from "../utils/format";

export function getDashboardStats() {
  const sessions = getStudySessions();
  const quizzes = getQuizResults();
  const today = todayKey();

  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const todayMinutes = sessions
    .filter((s) => s.date === today)
    .reduce((sum, s) => sum + s.minutes, 0);

  const quizAverage =
    quizzes.length > 0
      ? Math.round(
          quizzes.reduce((sum, q) => sum + (q.score / q.total) * 100, 0) /
            quizzes.length,
        )
      : null; // null = अभी कोई quiz नहीं दिया

  return {
    totalMinutes,
    todayMinutes,
    sessionCount: sessions.length,
    notesCount: getNotesGeneratedCount(),
    quizCount: quizzes.length,
    quizAverage,
    dailyGoal: getDailyGoal(),
    activities: getActivities().slice(0, 6),
    notesCount: getNotesGeneratedCount(),
  };
}

// ---------- Analytics ----------
/** आज से daysAgo दिन पहले की local date key */
function dateKeyDaysAgo(daysAgo) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return todayKey(date);
}

/** "2026-03-12" → "12 Mar"; new Date("2026-03-12") UTC मानता है, इसलिए खुद parse */
function shortDateLabel(dateKey) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

/** पिछले n दिनों का minutes प्रति local दिन; जिन दिन पढ़ाई नहीं हुई वे 0 के साथ */
export function getStudyTimeLastNDays(n = 7) {
  const days = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const date = dateKeyDaysAgo(i);
    days.push({ date, label: shortDateLabel(date), minutes: 0 });
  }

  const byDate = new Map(days.map((day) => [day.date, day]));
  for (const session of getStudySessions()) {
    const day = byDate.get(session?.date);
    if (day) day.minutes += Number(session.minutes) || 0;
  }
  return days;
}

/** Subject-wise total minutes, सबसे ज़्यादा पहले */
export function getStudyTimeBySubject() {
  const totals = new Map();

  for (const session of getStudySessions()) {
    const minutes = Number(session?.minutes) || 0;
    if (minutes <= 0) continue;
    const subject = (session?.subject || "").trim() || "Other";
    totals.set(subject, (totals.get(subject) || 0) + minutes);
  }

  return [...totals.entries()]
    .map(([subject, minutes]) => ({ subject, minutes }))
    .sort((a, b) => b.minutes - a.minutes);
}

/** हर quiz का score, पुराने से नए क्रम में (trend line के लिए) */
export function getQuizScoreTrend() {
  return getQuizResults()
    .filter((quiz) => Number(quiz?.total) > 0)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)))
    .map((quiz) => ({
      date: todayKey(new Date(quiz.createdAt)),
      percent: Math.round(((Number(quiz.score) || 0) / Number(quiz.total)) * 100),
      difficulty: quiz.difficulty || "medium",
    }));
}

/** सभी quiz results के topicBreakdown जोड़कर accuracy; सबसे कमज़ोर topic पहले */
export function getTopicAccuracy() {
  const totals = new Map();

  for (const quiz of getQuizResults()) {
    const breakdown = quiz?.topicBreakdown;
    if (!breakdown || typeof breakdown !== "object") continue;

    for (const [topic, stats] of Object.entries(breakdown)) {
      const total = Number(stats?.total) || 0;
      if (total <= 0) continue;

      const entry = totals.get(topic) || { topic, correct: 0, total: 0 };
      entry.correct += Math.min(Number(stats?.correct) || 0, total);
      entry.total += total;
      totals.set(topic, entry);
    }
  }

  return [...totals.values()]
    .map((entry) => ({
      ...entry,
      percent: Math.round((entry.correct / entry.total) * 100),
    }))
    .sort((a, b) => a.percent - b.percent || b.total - a.total);
}

/** Planner के overall numbers */
export function getPlannerStats() {
  const tasks = getTasks();
  const today = todayKey();
  const total = tasks.length;
  const completed = tasks.filter((task) => task?.done).length;
  const overdue = tasks.filter(
    (task) => !task?.done && task?.dueDate && task.dueDate < today,
  ).length;

  return {
    total,
    completed,
    overdue,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}
