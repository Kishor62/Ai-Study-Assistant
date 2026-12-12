import { Link } from "react-router-dom";
import { FileText, Info, Trash2 } from "lucide-react";
import Button from "../Button";
import SegmentedControl from "../SegmentedControl";

const MODE_OPTIONS = [
  { value: "simple", label: "Simple" },
  { value: "steps", label: "Step-by-step" },
];

const LANGUAGE_OPTIONS = [
  { value: "english", label: "English" },
  { value: "hindi", label: "हिंदी" },
  { value: "hinglish", label: "Hinglish" },
];

export default function ChatHeader({
  material,
  mode,
  language,
  onModeChange,
  onLanguageChange,
  onClear,
  canClear,
  disabled = false,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          {material ? (
            <p className="flex items-start gap-2 text-sm">
              <FileText size={16} className="mt-0.5 shrink-0 text-red-500" />
              <span className="min-w-0 break-words">
                Answering from{" "}
                <span className="font-semibold">{material.fileName}</span>
              </span>
            </p>
          ) : (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-400">
              <Info size={16} className="mt-0.5 shrink-0" />
              <span>
                No study material loaded – answers are general.{" "}
                <Link
                  to="/notes"
                  className="font-medium underline underline-offset-2 hover:no-underline"
                >
                  Upload a PDF
                </Link>
              </span>
            </p>
          )}
        </div>

        <Button
          variant="secondary"
          onClick={onClear}
          disabled={!canClear}
          className="shrink-0 self-start"
        >
          <Trash2 size={16} /> Clear chat
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <SegmentedControl
          label="Mode"
          options={MODE_OPTIONS}
          value={mode}
          onChange={onModeChange}
          disabled={disabled}
        />
        <SegmentedControl
          label="Language"
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={onLanguageChange}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
