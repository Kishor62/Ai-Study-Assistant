import ReactMarkdown from "react-markdown";
import { Bot } from "lucide-react";

/**
 * Markdown के हर element पर अपनी classes, ताकि light और dark दोनों में
 * पढ़ने लायक typography रहे. Raw HTML allowed नहीं है (react-markdown default).
 */
const markdownComponents = {
  p: ({ children }) => (
    <p className="mb-2 leading-relaxed last:mb-0">{children}</p>
  ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  ol: ({ children }) => (
    <ol className="mb-2 list-decimal space-y-1 pl-5 last:mb-0">{children}</ol>
  ),
  ul: ({ children }) => (
    <ul className="mb-2 list-disc space-y-1 pl-5 last:mb-0">{children}</ul>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  h1: ({ children }) => (
    <h3 className="mt-3 mb-1.5 font-semibold first:mt-0">{children}</h3>
  ),
  h2: ({ children }) => (
    <h3 className="mt-3 mb-1.5 font-semibold first:mt-0">{children}</h3>
  ),
  h3: ({ children }) => (
    <h3 className="mt-3 mb-1.5 font-semibold first:mt-0">{children}</h3>
  ),
  code: ({ children }) => (
    <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] dark:bg-slate-800">
      {children}
    </code>
  ),
  pre: ({ children }) => (
    <pre className="mb-2 overflow-x-auto rounded-lg bg-slate-100 p-3 text-xs last:mb-0 dark:bg-slate-800">
      {children}
    </pre>
  ),
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-indigo-600 underline underline-offset-2 dark:text-indigo-400"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-indigo-300 pl-3 text-slate-600 last:mb-0 dark:border-indigo-500/50 dark:text-slate-400">
      {children}
    </blockquote>
  ),
};

export default function ChatMessage({
  message,
  onFollowUp,
  followUpsDisabled = false,
}) {
  const isUser = message.role === "user";
  const followUps = Array.isArray(message.followUps) ? message.followUps : [];

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-white">
          {message.text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 sm:flex dark:bg-indigo-500/10 dark:text-indigo-400">
        <Bot size={18} />
      </div>

      <div className="min-w-0 max-w-[90%] sm:max-w-[85%]">
        <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 text-sm break-words shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <ReactMarkdown components={markdownComponents}>
            {message.text}
          </ReactMarkdown>
        </div>

        {followUps.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {followUps.map((question, index) => (
              <button
                key={index}
                type="button"
                disabled={followUpsDisabled}
                onClick={() => onFollowUp(question)}
                className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-indigo-500/60 dark:hover:bg-indigo-500/10"
              >
                {question}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
