import { Pencil, Trash2 } from "lucide-react";
import TaskForm from "./TaskForm";
import {
  PRIORITY_LABELS,
  dueDateLabel,
  getTaskStatus,
} from "../../utils/planner";

const priorityStyles = {
  high: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-400",
  low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
};

const iconButton =
  "rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800";

export default function TaskItem({
  task,
  today,
  subjects,
  editing,
  onToggle,
  onDelete,
  onEdit,
  onCancelEdit,
  onSubmitEdit,
}) {
  if (editing) {
    return (
      <li className="rounded-xl border border-indigo-300 bg-white p-3 dark:border-indigo-500/40 dark:bg-slate-900">
        <TaskForm
          key={task.id}
          task={task}
          subjects={subjects}
          onSubmit={(values) => onSubmitEdit(task.id, values)}
          onCancel={onCancelEdit}
        />
      </li>
    );
  }

  const overdue = getTaskStatus(task, today) === "overdue";

  return (
    <li
      className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:gap-3 ${
        overdue
          ? "border-red-300 bg-red-50 dark:border-red-500/40 dark:bg-red-500/10"
          : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <input
          id={`task-${task.id}`}
          type="checkbox"
          checked={task.done}
          onChange={() => onToggle(task.id)}
          aria-label={
            task.done
              ? `Mark "${task.title}" as not done`
              : `Mark "${task.title}" as done`
          }
          className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-indigo-600"
        />

        <div className="min-w-0 flex-1">
          <label
            htmlFor={`task-${task.id}`}
            className={`block cursor-pointer text-sm font-medium break-words ${
              task.done
                ? "text-slate-500 line-through dark:text-slate-500"
                : "text-slate-900 dark:text-slate-100"
            }`}
          >
            {task.title}
          </label>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
            <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400">
              {task.subject}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-medium ${
                priorityStyles[task.priority] ?? priorityStyles.low
              }`}
            >
              {PRIORITY_LABELS[task.priority] ?? task.priority}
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
      </div>

      <div className="flex shrink-0 items-center gap-1 self-end sm:self-auto">
        <button
          type="button"
          onClick={() => onEdit(task.id)}
          className={iconButton}
          aria-label={`Edit ${task.title}`}
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          className={`${iconButton} hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400`}
          aria-label={`Delete ${task.title}`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
