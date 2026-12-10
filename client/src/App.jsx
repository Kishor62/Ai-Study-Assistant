import { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, XCircle } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function App() {
  const [status, setStatus] = useState("checking"); // 'checking' | 'online' | 'offline'

  useEffect(() => {
    fetch(`${API_URL}/api/health`)
      .then((res) => (res.ok ? setStatus("online") : setStatus("offline")))
      .catch(() => setStatus("offline"));
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-3">
          <div className="rounded-xl bg-indigo-600 p-2 text-white">
            <BookOpen size={24} />
          </div>
          <h1 className="text-2xl font-bold">AI Study Assistant</h1>
        </div>
        <p className="mb-6 text-slate-600 dark:text-slate-400">
          Phase 1 setup check
        </p>

        <div className="flex items-center gap-2 text-sm font-medium">
          {status === "checking" && (
            <span className="text-slate-500">Checking backend...</span>
          )}
          {status === "online" && (
            <span className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 size={18} /> Backend connected
            </span>
          )}
          {status === "offline" && (
            <span className="flex items-center gap-2 text-red-600">
              <XCircle size={18} /> Backend not reachable
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
