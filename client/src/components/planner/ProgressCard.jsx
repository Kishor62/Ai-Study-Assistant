import Card from "../Card";
import { isCompletedToday } from "../../utils/planner";

export default function ProgressCard({ tasks, today }) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  const dueToday = tasks.filter((task) => task.dueDate === today).length;
  const completedToday = tasks.filter((task) =>
    isCompletedToday(task, today),
  ).length;

  return (
    <Card title="Progress" description="How much of your plan is done">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Completed today
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight">
            {completedToday}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-800">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Due today
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight">{dueToday}</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
          <span className="font-medium">Overall completion</span>
          <span className="text-slate-500 dark:text-slate-400">
            {done}/{total} tasks · {percent}%
          </span>
        </div>
        <div
          className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion"
        >
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              total > 0 && done === total ? "bg-emerald-500" : "bg-indigo-600"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
