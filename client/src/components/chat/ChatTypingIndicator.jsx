import { Bot } from "lucide-react";

export default function ChatTypingIndicator() {
  return (
    <div className="flex items-start gap-2" aria-live="polite">
      <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 sm:flex dark:bg-indigo-500/10 dark:text-indigo-400">
        <Bot size={18} />
      </div>
      <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <span className="sr-only">The tutor is typing…</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s] dark:bg-slate-500" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s] dark:bg-slate-500" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-slate-500" />
        </span>
      </div>
    </div>
  );
}
