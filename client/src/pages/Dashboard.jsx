import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarClock,
  Clock,
  FileText,
  ListChecks,
  MessageSquare,
  Trophy,
} from "lucide-react";
import RecentActivity from "../components/dashboard/RecentActivity";
import StatCard from "../components/StatCard";
import Card from "../components/Card";
import DailyGoalCard from "../components/dashboard/DailyGoalCard";
import LogStudyCard from "../components/dashboard/LogStudyCard";
import TodayTasksCard from "../components/dashboard/TodayTasksCard";

import { useAuth } from "../context/AuthContext";
import { getDashboardStats } from "../services/stats";
import { formatMinutes, getGreeting } from "../utils/format";

const quickActions = [
  { to: "/notes", label: "Generate notes from a PDF", icon: FileText },
  { to: "/quiz", label: "Practice with an AI quiz", icon: ListChecks },
  { to: "/chat", label: "Ask the study assistant", icon: MessageSquare },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(getDashboardStats);
  const refresh = () => setStats(getDashboardStats());

  // Signed in हो तो पहले नाम से बुलाओ
  const firstName = (user?.name ?? "").trim().split(/\s+/)[0] ?? "";

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          {getGreeting()}
          {firstName ? `, ${firstName}` : ""} 👋
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {today}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Total study time"
          value={formatMinutes(stats.totalMinutes)}
          hint={`${stats.sessionCount} session${stats.sessionCount === 1 ? "" : "s"} logged`}
          color="indigo"
        />
        <StatCard
          icon={CalendarClock}
          label="Studied today"
          value={formatMinutes(stats.todayMinutes)}
          hint={`Goal: ${formatMinutes(stats.dailyGoal)}`}
          color="sky"
        />
        <StatCard
          icon={FileText}
          label="Notes generated"
          value={stats.notesCount}
          hint="From your uploaded PDFs"
          color="emerald"
        />
        <StatCard
          icon={Trophy}
          label="Quiz average"
          value={stats.quizAverage === null ? "—" : `${stats.quizAverage}%`}
          hint={
            stats.quizCount > 0
              ? `${stats.quizCount} quiz${stats.quizCount === 1 ? "" : "zes"} taken`
              : "Take a quiz to see your score"
          }
          color="amber"
        />
      </div>

      {/* Goal + Log form */}
      <div className="grid gap-6 lg:grid-cols-2">
        <DailyGoalCard
          todayMinutes={stats.todayMinutes}
          dailyGoal={stats.dailyGoal}
          onUpdate={refresh}
        />
        <LogStudyCard onUpdate={refresh} />
      </div>

      {/* Today's tasks */}
      <TodayTasksCard />

      {/* Activity + Quick actions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentActivity activities={stats.activities} />
        </div>
        <Card title="Quick actions">
          <ul className="space-y-2">
            {quickActions.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <Link
                  to={to}
                  className="group flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm font-medium transition-colors hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-800 dark:hover:border-indigo-500/40 dark:hover:bg-indigo-500/10"
                >
                  <Icon
                    size={18}
                    className="text-indigo-600 dark:text-indigo-400"
                  />
                  <span className="flex-1">{label}</span>
                  <ArrowRight
                    size={16}
                    className="text-slate-400 transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
