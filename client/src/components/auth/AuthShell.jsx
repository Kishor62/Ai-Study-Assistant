import { Link } from "react-router-dom";
import { BookOpen, Moon, Sun } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

/**
 * Login/Signup का centered card. ये pages DashboardLayout के बाहर हैं,
 * इसलिए theme class यहीं apply करनी पड़ती है (वरना dark mode काम नहीं करेगा).
 */
export default function AuthShell({ title, subtitle, children, footer }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 px-4 py-6 dark:bg-slate-950">
      <div className="flex justify-end">
        <button
          onClick={toggleTheme}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="flex flex-1 items-center justify-center py-6">
        <div className="w-full max-w-md">
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
              <BookOpen size={24} />
            </div>
            <Link to="/" className="mt-3 text-lg font-bold hover:underline">
              AI Study Assistant
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-xl font-bold tracking-tight">{title}</h1>
            {subtitle && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {subtitle}
              </p>
            )}
            <div className="mt-5">{children}</div>
          </div>

          {footer && <div className="mt-4 text-center text-sm">{footer}</div>}

          <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Your notes, quizzes and planner stay saved in this browser.
          </p>
        </div>
      </div>
    </div>
  );
}
