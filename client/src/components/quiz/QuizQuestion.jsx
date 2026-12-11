import { useEffect } from "react";
import { Check, Keyboard, X } from "lucide-react";
import Card from "../Card";

const LETTERS = ["A", "B", "C", "D"];

export default function QuizQuestion({
  question,
  selected,
  onSelect,
  onNext,
  isLast,
}) {
  const answered = selected !== null && selected !== undefined;
  const isCorrect = answered && selected === question.correctIndex;

  // Keyboard: 1-4 से option चुनो, Enter से अगला सवाल
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const optionIndex = Number(event.key) - 1;
      if (!answered && optionIndex >= 0 && optionIndex < question.options.length) {
        event.preventDefault();
        onSelect(optionIndex);
        return;
      }
      if (event.key === "Enter" && answered) {
        event.preventDefault();
        onNext();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [answered, question.options.length, onSelect, onNext]);

  function optionClasses(index) {
    const base =
      "flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors disabled:cursor-default";

    if (!answered) {
      return `${base} border-slate-300 bg-white hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/10`;
    }
    if (index === question.correctIndex) {
      return `${base} border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500/60 dark:bg-emerald-500/10 dark:text-emerald-300`;
    }
    if (index === selected) {
      return `${base} border-red-500 bg-red-50 text-red-900 dark:border-red-500/60 dark:bg-red-500/10 dark:text-red-300`;
    }
    return `${base} border-slate-200 bg-slate-50 text-slate-500 opacity-70 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-500`;
  }

  return (
    <Card>
      {question.topic && (
        <span className="mb-3 inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {question.topic}
        </span>
      )}

      <h3 className="text-base font-semibold leading-relaxed sm:text-lg">
        {question.question}
      </h3>

      <div className="mt-4 space-y-2">
        {question.options.map((option, index) => (
          <button
            key={index}
            type="button"
            disabled={answered}
            onClick={() => onSelect(index)}
            className={optionClasses(index)}
          >
            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-slate-50 text-xs font-semibold dark:border-slate-600 dark:bg-slate-800">
              {LETTERS[index]}
            </span>
            <span className="flex-1">{option}</span>
            {answered && index === question.correctIndex && (
              <Check size={18} className="mt-0.5 shrink-0" />
            )}
            {answered && index === selected && index !== question.correctIndex && (
              <X size={18} className="mt-0.5 shrink-0" />
            )}
          </button>
        ))}
      </div>

      {answered && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/60">
          <p
            className={`font-medium ${
              isCorrect
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-red-600 dark:text-red-400"
            }`}
          >
            {isCorrect
              ? "Correct!"
              : `Not quite — the correct answer is ${LETTERS[question.correctIndex]}.`}
          </p>
          {question.explanation && (
            <p className="mt-1 leading-relaxed text-slate-600 dark:text-slate-400">
              {question.explanation}
            </p>
          )}
        </div>
      )}

      <p className="mt-4 hidden items-center gap-2 text-xs text-slate-400 sm:flex dark:text-slate-500">
        <Keyboard size={14} />
        <span>
          {answered
            ? "Press Enter for the next question."
            : "Press 1–4 to choose an answer."}
          {isLast && answered && " This is the last question."}
        </span>
      </p>
    </Card>
  );
}
