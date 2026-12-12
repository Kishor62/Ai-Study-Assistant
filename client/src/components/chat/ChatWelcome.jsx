import { MessageSquare } from "lucide-react";

const STARTER_QUESTIONS = [
  "Summarise this chapter in 5 points",
  "Explain the hardest topic in simple words",
  "Give me 3 exam questions with answers",
];

export default function ChatWelcome({ onSelect, disabled = false }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center dark:border-slate-700 dark:bg-slate-900">
      <div className="mx-auto mb-4 w-fit rounded-2xl bg-indigo-50 p-4 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
        <MessageSquare size={32} />
      </div>
      <h2 className="text-lg font-semibold">Ask your study tutor anything</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
        Doubts, definitions, steps or exam-style explanations — in English,
        Hindi or Hinglish. Start with one of these:
      </p>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {STARTER_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(question)}
            className="rounded-full border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/10"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
