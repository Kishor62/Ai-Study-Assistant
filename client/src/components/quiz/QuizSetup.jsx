import { AlertTriangle, Info, Play } from "lucide-react";
import Card from "../Card";
import Button from "../Button";
import SegmentedControl from "../SegmentedControl";

const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const COUNT_OPTIONS = [
  { value: 5, label: "5" },
  { value: 10, label: "10" },
  { value: 15, label: "15" },
];

const LANGUAGE_OPTIONS = [
  { value: "english", label: "English" },
  { value: "hindi", label: "हिंदी" },
];

export default function QuizSetup({
  fileName,
  poorQuality,
  difficulty,
  count,
  language,
  onDifficultyChange,
  onCountChange,
  onLanguageChange,
  onStart,
  loading,
}) {
  return (
    <Card
      title="Create a quiz"
      description="Questions are generated only from your uploaded study material."
    >
      {poorQuality && (
        <p className="mb-4 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-400">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>
            The text in <strong>{fileName}</strong> could not be read properly, so
            this quiz may be inaccurate. Try a clearer PDF for better questions.
          </span>
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <SegmentedControl
          label="Difficulty"
          options={DIFFICULTY_OPTIONS}
          value={difficulty}
          onChange={onDifficultyChange}
          disabled={loading}
        />
        <SegmentedControl
          label="Questions"
          options={COUNT_OPTIONS}
          value={count}
          onChange={onCountChange}
          disabled={loading}
        />
        <SegmentedControl
          label="Language"
          options={LANGUAGE_OPTIONS}
          value={language}
          onChange={onLanguageChange}
          disabled={loading}
        />
        <Button onClick={onStart} loading={loading} className="sm:ml-auto">
          {!loading && <Play size={16} />}
          {loading ? "Preparing..." : "Start quiz"}
        </Button>
      </div>

      <p className="mt-4 flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Info size={14} className="mt-0.5 shrink-0" />
        <span>
          Leaving this page in the middle of a quiz loses your progress. A quiz
          usually takes 10–30 seconds to prepare.
        </span>
      </p>
    </Card>
  );
}
