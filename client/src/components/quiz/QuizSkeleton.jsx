import { ListChecks } from "lucide-react";
import Card from "../Card";

export default function QuizSkeleton() {
  return (
    <Card>
      <div className="mb-5 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
        <ListChecks size={16} className="animate-pulse" />
        Preparing your quiz... this usually takes 10–30 seconds.
      </div>
      <div className="animate-pulse space-y-3" aria-hidden="true">
        <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="pt-3" />
        {[1, 2, 3, 4].map((option) => (
          <div
            key={option}
            className="h-12 w-full rounded-xl bg-slate-200 dark:bg-slate-800"
          />
        ))}
      </div>
    </Card>
  );
}
