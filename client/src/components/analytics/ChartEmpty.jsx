import { Link } from "react-router-dom";

/**
 * हर chart/card का अपना empty state: क्या करने से यह chart भरेगा, वह भी बताते हैं.
 */
export default function ChartEmpty({ message, actionLabel, to, height = 220 }) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 text-center dark:border-slate-700"
      style={{ minHeight: height }}
    >
      <p className="max-w-xs text-sm text-slate-600 dark:text-slate-400">
        {message}
      </p>
      {to && actionLabel && (
        <Link
          to={to}
          className="mt-3 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
