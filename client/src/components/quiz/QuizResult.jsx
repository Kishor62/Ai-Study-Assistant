import { Link } from "react-router-dom";
import {
  CircleCheckBig,
  CircleX,
  NotebookPen,
  RotateCcw,
  Sparkles,
  Trophy,
} from "lucide-react";
import Card from "../Card";
import Button from "../Button";

const WEAK_TOPIC_PERCENT = 50;

// Accuracy के हिसाब से bar का रंग: green >= 80, amber 50-79, red < 50
const TONES = {
  good: { bar: "bg-emerald-500", text: "text-emerald-600 dark:text-emerald-400" },
  ok: { bar: "bg-amber-500", text: "text-amber-600 dark:text-amber-400" },
  weak: { bar: "bg-red-500", text: "text-red-600 dark:text-red-400" },
};

function toneFor(percent) {
  if (percent >= 80) return TONES.good;
  if (percent >= WEAK_TOPIC_PERCENT) return TONES.ok;
  return TONES.weak;
}

function scoreMessage(percent) {
  if (percent >= 80) return "Excellent! You're exam-ready.";
  if (percent >= WEAK_TOPIC_PERCENT)
    return "Good effort. Review your mistakes below.";
  return "Revise the topics below and try again.";
}

/**
 * Quiz का पूरा result: score, topic-wise performance, weak topics और mistakes.
 * answers = { [questionIndex]: chosenOptionIndex }
 */
export default function QuizResult({
  questions,
  answers,
  score,
  total,
  topicBreakdown,
  onRetry,
  onNewQuiz,
}) {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;

  const topics = Object.entries(topicBreakdown || {}).map(
    ([topic, stats]) => ({
      topic,
      correct: stats.correct,
      total: stats.total,
      percent:
        stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }),
  );
  const weakTopics = topics.filter(
    (item) => item.percent < WEAK_TOPIC_PERCENT,
  );

  const mistakes = [];
  questions.forEach((question, index) => {
    if (answers[index] !== question.correctIndex) {
      mistakes.push({ question, index, chosen: answers[index] });
    }
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Score card */}
      <Card>
        <div className="flex flex-col items-center py-4 text-center">
          <div className="mb-4 rounded-2xl bg-indigo-50 p-4 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
            <Trophy size={32} />
          </div>
          <p className="text-5xl font-bold tracking-tight">{percent}%</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {score} / {total} correct
          </p>
          <p className="mt-3 max-w-sm text-sm font-medium text-indigo-600 dark:text-indigo-400">
            {scoreMessage(percent)}
          </p>
        </div>
      </Card>

      {/* Topic-wise performance */}
      <Card
        title="Topic-wise performance"
        description="Accuracy in each topic from this quiz."
      >
        <ul className="space-y-4">
          {topics.map((item) => {
            const tone = toneFor(item.percent);
            return (
              <li key={item.topic}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <p className="min-w-0 break-words text-sm font-medium">
                    {item.topic}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className={`font-semibold ${tone.text}`}>
                      {item.percent}%
                    </span>
                    <span className="mx-1.5 text-slate-300 dark:text-slate-600">
                      ·
                    </span>
                    {item.correct} / {item.total}
                  </p>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${item.topic} accuracy`}
                  aria-valuenow={item.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </Card>

      {/* Weak topics */}
      {weakTopics.length > 0 && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 dark:border-red-500/30 dark:bg-red-500/10">
          <div className="flex items-start gap-3">
            <div className="shrink-0 rounded-xl bg-red-100 p-2 text-red-600 dark:bg-red-500/15 dark:text-red-400">
              <NotebookPen size={18} />
            </div>
            <div className="min-w-0">
              <h2 className="font-semibold text-red-900 dark:text-red-200">
                Weak topics
              </h2>
              <p className="mt-0.5 text-sm text-red-800 dark:text-red-300/80">
                You scored under 50% in{" "}
                {weakTopics.length === 1 ? "this topic" : "these topics"}.
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {weakTopics.map((item) => (
                  <li
                    key={item.topic}
                    className="rounded-full bg-white px-3 py-1 text-xs font-medium text-red-700 dark:bg-slate-900/50 dark:text-red-300"
                  >
                    {item.topic} · {item.correct} / {item.total}
                  </li>
                ))}
              </ul>
              <Link
                to="/notes"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
              >
                <NotebookPen size={16} />
                Revise in AI Notes
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Review mistakes */}
      <Card
        title="Review mistakes"
        description={
          mistakes.length === 0
            ? "Nothing to review — you got everything right."
            : `${mistakes.length} of ${total} questions to revisit.`
        }
      >
        {mistakes.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300">
            <CircleCheckBig size={18} className="mt-0.5 shrink-0" />
            <p className="leading-relaxed">
              Perfect score! Every question was correct — keep it up. 🎉
            </p>
          </div>
        ) : (
          <ol className="space-y-3">
            {mistakes.map(({ question, index, chosen }) => (
              <li
                key={index}
                className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 shrink-0 rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    Q{index + 1}
                  </span>
                  <p className="min-w-0 break-words text-sm font-medium leading-relaxed">
                    {question.question}
                  </p>
                </div>

                <div className="mt-3 space-y-2 text-sm">
                  <p className="flex items-start gap-2 text-red-600 dark:text-red-400">
                    <CircleX size={16} className="mt-0.5 shrink-0" />
                    <span className="min-w-0 break-words">
                      <span className="font-medium">Your answer:</span>{" "}
                      {chosen === undefined
                        ? "Not answered"
                        : question.options[chosen]}
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-emerald-600 dark:text-emerald-400">
                    <CircleCheckBig size={16} className="mt-0.5 shrink-0" />
                    <span className="min-w-0 break-words">
                      <span className="font-medium">Correct answer:</span>{" "}
                      {question.options[question.correctIndex]}
                    </span>
                  </p>
                </div>

                {question.explanation && (
                  <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
                    {question.explanation}
                  </p>
                )}
              </li>
            ))}
          </ol>
        )}
      </Card>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button onClick={onRetry} className="flex-1">
          <RotateCcw size={16} />
          Retry same quiz
        </Button>
        <Button variant="secondary" onClick={onNewQuiz} className="flex-1">
          <Sparkles size={16} />
          New quiz
        </Button>
      </div>
      <p className="text-center text-xs text-slate-500 dark:text-slate-400">
        Retry uses the same questions with the options in a new order — no new
        AI request is made.
      </p>
    </div>
  );
}
