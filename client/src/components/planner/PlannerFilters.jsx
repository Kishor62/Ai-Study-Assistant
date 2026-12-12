import { FILTERS } from "../../utils/planner";

export default function PlannerFilters({
  filter,
  counts,
  onFilterChange,
  subjects = [],
  subject,
  onSubjectChange,
}) {
  return (
    <div className="space-y-3">
      {/* Tabs: mobile पर horizontally scroll होते हैं */}
      <div
        role="tablist"
        aria-label="Filter tasks"
        className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {FILTERS.map(({ value, label }) => {
          const selected = value === filter;
          return (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onFilterChange(value)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                selected
                  ? "border-indigo-600 bg-indigo-600 text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
              }`}
            >
              {label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-xs ${
                  selected
                    ? "bg-white/25"
                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {counts[value] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {subjects.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Subject:
          </span>
          {["all", ...subjects].map((value) => {
            const selected = value === subject;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onSubjectChange(value)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  selected
                    ? "border-indigo-600 bg-indigo-50 text-indigo-700 dark:border-indigo-500/60 dark:bg-indigo-500/10 dark:text-indigo-400"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800"
                }`}
              >
                {value === "all" ? "All subjects" : value}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
