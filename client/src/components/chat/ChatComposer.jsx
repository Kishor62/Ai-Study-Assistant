import { SendHorizontal } from "lucide-react";
import Button from "../Button";

export default function ChatComposer({ value, onChange, onSend, sending }) {
  const trimmed = value.trim();

  function handleKeyDown(event) {
    // Enter = भेजो, Shift+Enter = नई line
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!sending && trimmed) onSend();
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-end gap-2">
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          rows={2}
          maxLength={2000}
          placeholder="Ask a question about your study material..."
          aria-label="Your question"
          className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <Button
          onClick={onSend}
          disabled={!trimmed || sending}
          aria-label="Send message"
          className="h-11 shrink-0 px-3"
        >
          <SendHorizontal size={18} />
          <span className="hidden sm:inline">Send</span>
        </Button>
      </div>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        AI answers can be wrong. Verify with your textbook.
      </p>
    </div>
  );
}
