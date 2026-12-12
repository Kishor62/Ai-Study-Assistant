import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../Card";
import { getTasks, toggleTask } from "../../services/storage";
import { todayKey } from "../../utils/format";
import { dueDateLabel, isDueOrOverdue, sortTasks } from "../../utils/planner";

const MAX_TASKS = 5;

export default function TodayTasksCard() {
  const [tasks, setTasks] = useState(getTasks);
  const today = todayKey();

  const pending = sortTasks(
    tasks.filter((task) => isDueOrOverdue(task, today)),
  ).slice(0, MAX_TASKS);

  function handleToggle(id) {
    const updated = toggleTask(id);
    if (!updated) {
      toast.error("Could not update the task. Browser storage may be full.");
      return;
    }
    setTasks(getTasks());
    if (updated.done) toast.success("Task completed");
  }

  return (
    <Card
      title="Today's tasks"
      description="Due today or overdue"
      action={
        <Link
          to="/planner"
          className="flex shrink-0 items-center gap-1 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Open planner <ArrowRight size={14} />
        </Link>
      }
    >
      {pending.length === 0 ? (
        <div className="flex flex-col items-center py-6 text-center">
          <CheckCircle2 size={28} className="text-emerald-500" />
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Nothing due today. Plan your next study session.
          </p>
          <Link
            to="/planner"
            className="mt-2 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Add a task
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {pending.map((task) => {
            const overdue = task.dueDate < today;
            return (
              <li
                key={task.id}
                className="flex items-start gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <input
                  id={`dashboard-task-${task.id}`}
                  type="checkbox"
                  checked={task.done}
                  onChange={() => handleToggle(task.id)}
                  aria-label={`Mark "${task.title}" as done`}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
                />
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`dashboard-task-${task.id}`}
                    className="block cursor-pointer text-sm font-medium break-words"
                  >
                    {task.title}
                  </label>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
                      {task.subject}
                    </span>
                    <span
                      className={
                        overdue
                          ? "font-medium text-red-600 dark:text-red-400"
                          : "text-slate-500 dark:text-slate-400"
                      }
                    >
                      {dueDateLabel(task.dueDate, today)}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
