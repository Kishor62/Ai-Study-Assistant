import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { navItems } from "../config/navigation";
import { useTheme } from "../hooks/useTheme";
import { checkHealth } from "../services/api";

const statusStyles = {
  checking: { text: "Connecting...", dot: "bg-amber-500" },
  online: { text: "AI Online", dot: "bg-emerald-500" },
  offline: { text: "AI Offline", dot: "bg-red-500" },
};

export default function Topbar({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const [apiStatus, setApiStatus] = useState("checking");

  const currentPage = navItems.find((item) => item.path === pathname);
  const title = currentPage ? currentPage.label : "Page not found";

  useEffect(() => {
    let cancelled = false;

    checkHealth().then((ok) => {
      if (cancelled) return;
      setApiStatus(ok ? "online" : "offline");
      if (!ok) {
        toast.error(
          "Cannot reach the server. AI features are unavailable right now.",
          {
            id: "api-offline", // same toast दो बार न दिखे
          },
        );
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const status = statusStyles[apiStatus];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        <span className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
          <span className={`h-2 w-2 rounded-full ${status.dot}`} />
          {status.text}
        </span>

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
    </header>
  );
}
