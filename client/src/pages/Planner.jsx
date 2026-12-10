import { CalendarCheck } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function Planner() {
  return (
    <EmptyState
      icon={CalendarCheck}
      badge="Under construction"
      title="Study Planner"
      description="Plan subjects, tasks and deadlines, and track your progress. Coming in Phase 7."
    />
  );
}
