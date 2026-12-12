import { Link } from "react-router-dom";
import Card from "../Card";

const WEAK_TOPIC_PERCENT = 70;
const MAX_TOPICS = 5;

function barColor(percent) {
  if (percent < 40) return "bg-red-500";
  if (percent < WEAK_TOPIC_PERCENT) return "bg-amber-500";
  return "bg-emerald-500";
}

/**
 * सबसे कमज़ोर 5 topics (70% से नीचे) accuracy bars के साथ.
 * Data न हो तो ऐसा empty state जो बताए कि इसे कौन सा action भरेगा.
 */
export default function WeakTopicsCard({ topics }) {
  const weakTopics = topics
    .filter((topic) => topic.percent < WEAK_TOPIC_PERCENT)
    .slice(0, MAX_TOPICS);

  return (
    <Card
      title="Topics to revise"
      description="Lowest accuracy across all your quizzes"
      action={
        <Link
          to="/notes"
          className="shrink-0 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
        >
          Revise with notes
        </Link>
      }
    >
      {topics.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-10 text-center dark:border-slate-700">
          <p className="max-w-xs text-sm text-slate-600 dark:text-slate-400">
            No topic accuracy yet. Take a quiz to see which topics need work.
          </p>
          <Link
            to="/quiz"
            className="mt-3 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Take a quiz
          </Link>
        </div>
      ) : weakTopics.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-300 px-4 py-10 text-center dark:border-emerald-500/40">
          <p className="max-w-xs text-sm text-slate-600 dark:text-slate-400">
            Every topic is at {WEAK_TOPIC_PERCENT}% or above. Keep practising to
            stay sharp.
          </p>
          <Link
            to="/quiz"
            className="mt-3 text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            Take another quiz
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {weakTopics.map((topic) => (
            <li key={topic.topic}>
              <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-2 text-sm">
                <span className="min-w-0 font-medium break-words">
                  {topic.topic}
                </span>
                <span className="shrink-0 text-slate-500 dark:text-slate-400">
                  {topic.correct}/{topic.total} · {topic.percent}%
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className={`h-full rounded-full ${barColor(topic.percent)}`}
                  style={{ width: `${topic.percent}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
