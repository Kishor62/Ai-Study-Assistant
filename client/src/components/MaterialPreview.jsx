import { AlertTriangle, FileText, Trash2 } from "lucide-react";
import Card from "./Card";
import Button from "./Button";
import { timeAgo } from "../utils/format";

export default function MaterialPreview({ material, onRemove }) {
  return (
    <Card
      title="Current study material"
      description="Notes, quizzes and chat will use this text."
      action={
        <Button variant="secondary" onClick={onRemove}>
          <Trash2 size={16} /> Remove
        </Button>
      }
    >
      <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
        <FileText size={20} className="shrink-0 text-red-500" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{material.fileName}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {material.pages} page{material.pages === 1 ? "" : "s"} ·{" "}
            {material.characters.toLocaleString("en-IN")} characters · uploaded{" "}
            {timeAgo(material.uploadedAt)}
          </p>
        </div>
      </div>

      {material.quality === "poor" && (
        <p className="mb-4 flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            The text in this PDF could not be read correctly. This often happens
            with Hindi or other Indian-language PDFs that use non-Unicode fonts.
            AI results from this text may be inaccurate. Try an English or
            Unicode-based PDF for now.
          </span>
        </p>
      )}

      <details>
        <summary className="cursor-pointer text-sm font-medium text-indigo-600 select-none hover:underline dark:text-indigo-400">
          View extracted text
        </summary>
        <div className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
          {material.text}
        </div>
      </details>
    </Card>
  );
}
