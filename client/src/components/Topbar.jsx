import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, LogOut, Menu, Moon, Sun } from "lucide-react";
import toast from "react-hot-toast";
import { navItems } from "../config/navigation";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";
import { checkHealth } from "../services/api";

const statusStyles = {
  checking: { text: "Connecting...", dot: "bg-amber-500" },
  online: { text: "AI Online", dot: "bg-emerald-500" },
  offline: { text: "AI Offline", dot: "bg-red-500" },
};

function initialOf(name) {
  const trimmed = (name ?? "").trim();
  return trimmed ? trimmed[0].toUpperCase() : "?";
}

export default function Topbar({ onMenuClick }) {
  const { theme, toggleTheme } = useTheme();
  const { pathname } = useLocation();
  const { user, status, logout } = useAuth();
  const [apiStatus, setApiStatus] = useState("checking");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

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

  // Dropdown बाहर click या Escape पर बंद हो
  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    toast.success("Logged out");
  }

  const apiState = statusStyles[apiStatus];

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="truncate text-lg font-semibold">{title}</h1>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 sm:flex dark:border-slate-700 dark:text-slate-300">
          <span className={`h-2 w-2 rounded-full ${apiState.dot}`} />
          {apiState.text}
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

        {status === "loading" ? (
          <span
            className="h-9 w-9 animate-pulse rounded-full bg-slate-200 dark:bg-slate-800"
            aria-hidden="true"
          />
        ) : user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Account menu"
              className="flex items-center gap-1.5 rounded-full border border-slate-200 py-1 pr-2 pl-1 text-sm font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-7 w-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                  {initialOf(user.name)}
                </span>
              )}
              <span className="hidden max-w-[6rem] truncate sm:inline">
                {user.name}
              </span>
              <ChevronDown
                size={14}
                className="text-slate-500 dark:text-slate-400"
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 z-30 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                  <p className="truncate text-sm font-semibold">{user.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user.email}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <LogOut size={16} /> Log out
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
}