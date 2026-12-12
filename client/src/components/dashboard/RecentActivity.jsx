import {
  Activity,
  CalendarCheck,
  Clock,
  FileText,
  ListChecks,
  MessageSquare,
} from "lucide-react";
import Card from "../Card";
import { timeAgo } from "../../utils/format";

const typeIcons = {
  study: Clock,
  notes: FileText,
  quiz: ListChecks,
  planner: CalendarCheck,
  chat: MessageSquare,
};

export default function RecentActivity({ activities }) {
  return (
    <Card title="Recent activity" description="Your latest study actions">
      {activities.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <Activity size={28} className="text-slate-400" />
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            No activity yet. Log a study session to get started.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {activities.map((activity) => {
            const Icon = typeIcons[activity.type] || Activity;
            return (
              <li key={activity.id} className="flex items-center gap-3 py-3">
                <div className="rounded-lg bg-slate-100 p-2 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <Icon size={16} />
                </div>
                <p className="min-w-0 flex-1 truncate text-sm">
                  {activity.title}
                </p>
                <time
                  dateTime={activity.createdAt}
                  className="shrink-0 text-xs text-slate-500 dark:text-slate-400"
                >
                  {timeAgo(activity.createdAt)}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
