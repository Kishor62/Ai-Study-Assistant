import { MessageSquare } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function Chat() {
  return (
    <EmptyState
      icon={MessageSquare}
      badge="Under construction"
      title="Study Chat"
      description="Ask questions about your study material and get step-by-step answers. Coming in Phase 6."
    />
  );
}
