import { useState } from "react";
import { Clock, ListChecks, Target, TrendingUp } from "lucide-react";
import Card from "../components/Card";
import StatCard from "../components/StatCard";
import SegmentedControl from "../components/SegmentedControl";
import StudyTimeChart from "../components/analytics/StudyTimeChart";
import QuizTrendChart from "../components/analytics/QuizTrendChart";
import SubjectTimeChart from "../components/analytics/SubjectTimeChart";
import WeakTopicsCard from "../components/analytics/WeakTopicsCard";
import {
  getDashboardStats,
  getPlannerStats,
  getQuizScoreTrend,
  getStudyTimeBySubject,
  getStudyTimeLastNDays,
  getTopicAccuracy,
} from "../services/stats";
import { formatMinutes } from "../utils/format";

const RANGE_OPTIONS = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
];

export default function Analytics() {
  // यह page कुछ बदलता नहीं, इसलिए data mount पर एक ही बार पढ़ते हैं
  const [data] = useState(() => ({
    dashboard: getDashboardStats(),
    planner: getPlannerStats(),
    last7: getStudyTimeLastNDays(7),
    last30: getStudyTimeLastNDays(30),
    bySubject: getStudyTimeBySubject(),
    quizTrend: getQuizScoreTrend(),
    topicAccuracy: getTopicAccuracy(),
  }));
  const [range, setRange] = useState(7);

  const { dashboard, planner } = data;
  const studyDays = range === 30 ? data.last30 : data.last7;
  const rangeMinutes = studyDays.reduce((sum, day) => sum + day.minutes, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Learning analytics</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your study time, quiz scores and weak topics — built only from your own
          activity.
        </p>
      </div>

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Clock}
          label="Total study time"
          value={formatMinutes(dashboard.totalMinutes)}
          hint={`${dashboard.sessionCount} session${dashboard.sessionCount === 1 ? "" : "s"} logged`}
          color="indigo"
        />
        <StatCard
          icon={TrendingUp}
          label="Average quiz score"
          value={dashboard.quizAverage === null ? "—" : `${dashboard.quizAverage}%`}
          hint={
            dashboard.quizCount > 0
              ? "Across all your quizzes"
              : "Take a quiz to see your average"
          }
          color="sky"
        />
        <StatCard
          icon={ListChecks}
          label="Quizzes taken"
          value={dashboard.quizCount}
          hint={
            dashboard.quizCount > 0
              ? "Each quiz sharpens your weak topics"
              : "No quizzes yet"
          }
          color="emerald"
        />
        <StatCard
          icon={Target}
          label="Task completion"
          value={`${planner.percent}%`}
          hint={
            planner.total === 0
              ? "No tasks yet"
              : `${planner.completed} of ${planner.total} done${
                  planner.overdue > 0 ? ` · ${planner.overdue} overdue` : ""
                }`
          }
          color="amber"
        />
      </div>

      {/* Study time per day */}
      <Card
        className="min-w-0"
        title="Study time per day"
        description={`${formatMinutes(rangeMinutes)} in the last ${range} days`}
        action={
          <SegmentedControl
            label="Range"
            options={RANGE_OPTIONS}
            value={range}
            onChange={setRange}
          />
        }
      >
        <StudyTimeChart data={studyDays} range={range} />
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card
          className="min-w-0"
          title="Quiz score trend"
          description="Every attempt, oldest to newest"
        >
          <QuizTrendChart data={data.quizTrend} />
        </Card>

        <Card
          className="min-w-0"
          title="Study time by subject"
          description="Where your hours actually go"
        >
          <SubjectTimeChart data={data.bySubject} />
        </Card>
      </div>

      <WeakTopicsCard topics={data.topicAccuracy} />
    </div>
  );
}
