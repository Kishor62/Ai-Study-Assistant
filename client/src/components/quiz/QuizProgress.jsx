export default function QuizProgress({ current, total, score }) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="font-medium">
          Question {current} of {total}
        </p>
        <p className="text-slate-500 dark:text-slate-400">
          Current score:{" "}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {score}
          </span>
          /{total}
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuenow={current}
        aria-valuemin={0}
        aria-valuemax={total}
        className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
      >
        <div
          className="h-full rounded-full bg-indigo-600 transition-all duration-300 dark:bg-indigo-500"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
