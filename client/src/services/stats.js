import {
  getStudySessions,
  getNotesGeneratedCount,
  getQuizResults,
  getActivities,
  getDailyGoal,
  getNotes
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
    notesCount: getNotes().length,
    quizCount: quizzes.length,
    quizAverage,
    dailyGoal: getDailyGoal(),
    activities: getActivities().slice(0, 6),
    notesCount: getNotesGeneratedCount(),
  };
}
