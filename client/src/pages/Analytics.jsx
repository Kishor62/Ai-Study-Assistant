import { BarChart3 } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function Analytics() {
  return (
    <EmptyState
      icon={BarChart3}
      badge="Under construction"
      title="Learning Analytics"
      description="Charts for quiz scores, study time and subject-wise performance. Coming in Phase 8."
    />
  );
}
