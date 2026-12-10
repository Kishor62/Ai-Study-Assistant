import { useState } from "react";
import { Pencil } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../Card";
import Button from "../Button";
import Input from "../Input";
import { setDailyGoal } from "../../services/storage";
import { formatMinutes } from "../../utils/format";

export default function DailyGoalCard({ todayMinutes, dailyGoal, onUpdate }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  const percent = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  const completed = todayMinutes >= dailyGoal;

  function startEditing() {
    setValue(String(dailyGoal));
    setError("");
    setEditing(true);
  }

  function handleSave(e) {
    e.preventDefault();
    const minutes = Number(value);
    if (!Number.isInteger(minutes) || minutes < 15 || minutes > 720) {
      setError("Enter a whole number between 15 and 720.");
      return;
    }
    if (!setDailyGoal(minutes)) {
      toast.error("Could not save. Browser storage may be full or blocked.");
      return;
    }
    toast.success("Daily goal updated");
    setEditing(false);
    onUpdate();
  }

  return (
    <Card
      title="Today's goal"
      description={
        completed
          ? "Goal completed. Great work! 🎉"
          : "Keep going, you can do it."
      }
      action={
        !editing && (
          <Button
            variant="ghost"
            onClick={startEditing}
            className="px-2"
            aria-label="Edit daily goal"
          >
            <Pencil size={16} />
          </Button>
        )
      }
    >
      {editing ? (
        <form onSubmit={handleSave} className="space-y-3">
          <Input
            id="daily-goal"
            label="Daily goal (minutes)"
            type="number"
            min={15}
            max={720}
            step={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            error={error}
            autoFocus
          />
          <div className="flex gap-2">
            <Button type="submit">Save</Button>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="mb-2 flex items-baseline justify-between">
            <span className="text-2xl font-bold">
              {formatMinutes(todayMinutes)}
            </span>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              of {formatMinutes(dailyGoal)}
            </span>
          </div>
          <div
            className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Daily goal progress"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                completed ? "bg-emerald-500" : "bg-indigo-600"
              }`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {percent}% complete
          </p>
        </>
      )}
    </Card>
  );
}
