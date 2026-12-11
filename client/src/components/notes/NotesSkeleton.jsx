import { Sparkles } from "lucide-react";
import Card from "../Card";

export default function NotesSkeleton() {
  return (
    <Card>
      <div className="mb-5 flex items-center gap-2 text-sm font-medium text-indigo-600 dark:text-indigo-400">
        <Sparkles size={16} className="animate-pulse" />
        Generating your notes... this usually takes 10–30 seconds.
      </div>
      <div className="animate-pulse space-y-4" aria-hidden="true">
        <div className="h-6 w-1/2 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-full rounded bg-slate-200 dark:bg-slate-800" />
        <div className="h-4 w-5/6 rounded bg-slate-200 dark:bg-slate-800" />
        <div className="pt-2" />
        {[1, 2].map((block) => (
          <div key={block} className="space-y-2">
            <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-full rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-11/12 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
          </div>
        ))}
      </div>
    </Card>
  );
}
