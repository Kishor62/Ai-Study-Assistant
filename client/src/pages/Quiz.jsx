import { ListChecks } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function Quiz() {
  return (
    <EmptyState
      icon={ListChecks}
      badge="Under construction"
      title="AI Quiz Generator"
      description="Practice MCQs generated from your study material. Coming in Phase 5."
    />
  );
}
