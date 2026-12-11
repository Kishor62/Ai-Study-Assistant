import { Copy, Download, Star } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../Card";
import Button from "../Button";
import {
  downloadTextFile,
  notesToText,
  toSafeFileName,
} from "../../utils/notesExport";
import { timeAgo } from "../../utils/format";

export default function NotesViewer({ note }) {
  const { notes } = note;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(notesToText(note));
      toast.success("Notes copied to clipboard");
    } catch {
      toast.error("Could not copy. Please use Download instead.");
    }
  }

  function handleDownload() {
    downloadTextFile(notesToText(note), `${toSafeFileName(notes.title)}.txt`);
    toast.success("Download started");
  }

  return (
    <Card>
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between dark:border-slate-800">
        <div className="min-w-0">
          <h2 className="text-xl font-bold tracking-tight">{notes.title}</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="capitalize">{note.mode}</span> notes ·{" "}
            <span className="capitalize">{note.language}</span> · from{" "}
            {note.fileName} · {timeAgo(note.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="secondary" onClick={handleCopy}>
            <Copy size={16} /> Copy
          </Button>
          <Button onClick={handleDownload}>
            <Download size={16} /> Download
          </Button>
        </div>
      </div>

      {/* Summary */}
      {notes.summary && (
        <p className="mb-6 rounded-xl bg-indigo-50 p-4 text-sm leading-relaxed text-indigo-900 dark:bg-indigo-500/10 dark:text-indigo-200">
          {notes.summary}
        </p>
      )}

      {/* Sections */}
      <div className="space-y-6">
        {notes.sections.map((section, index) => (
          <section key={index}>
            <h3 className="mb-2 font-semibold">
              <span className="mr-2 text-indigo-600 dark:text-indigo-400">
                {index + 1}.
              </span>
              {section.heading}
            </h3>
            <ul className="space-y-1.5 pl-6">
              {section.points.map((point, i) => (
                <li
                  key={i}
                  className="list-disc text-sm leading-relaxed text-slate-700 marker:text-indigo-400 dark:text-slate-300"
                >
                  {point}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* Key topics */}
      {notes.keyTopics.length > 0 && (
        <div className="mt-8">
          <h3 className="mb-3 flex items-center gap-2 font-semibold">
            <Star size={18} className="text-amber-500" /> Important topics for
            exams
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {notes.keyTopics.map((topic, index) => (
              <div
                key={index}
                className="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/20 dark:bg-amber-500/5"
              >
                <p className="text-sm font-semibold text-amber-900 dark:text-amber-300">
                  {topic.name}
                </p>
                <p className="mt-1 text-xs text-amber-800/80 dark:text-amber-200/70">
                  {topic.why}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <p className="mt-6 text-xs text-slate-500 dark:text-slate-400">
        AI-generated notes may contain mistakes. Always verify important facts
        with your textbook.
      </p>
    </Card>
  );
}
