import { FileText, Trash2 } from "lucide-react";
import Card from "../Card";
import { timeAgo } from "../../utils/format";

export default function NotesHistory({ notes, activeId, onSelect, onDelete }) {
  return (
    <Card
      title="Saved notes"
      description={`${notes.length} of 20 saved in this browser`}
    >
      {notes.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Notes you generate will appear here.
        </p>
      ) : (
        <ul className="space-y-1">
          {notes.map((note) => (
            <li key={note.id} className="group flex items-center gap-1">
              <button
                type="button"
                onClick={() => onSelect(note)}
                className={`flex min-w-0 flex-1 items-start gap-3 rounded-lg p-2.5 text-left transition-colors ${
                  note.id === activeId
                    ? "bg-indigo-50 dark:bg-indigo-500/10"
                    : "hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <FileText
                  size={16}
                  className="mt-0.5 shrink-0 text-indigo-500"
                />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {note.notes.title}
                  </span>
                  <span className="block text-xs text-slate-500 capitalize dark:text-slate-400">
                    {note.mode} · {note.language} · {timeAgo(note.createdAt)}
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(note)}
                className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                aria-label={`Delete ${note.notes.title}`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
