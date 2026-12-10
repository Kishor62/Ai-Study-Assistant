import { FileText } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function Notes() {
  return (
    <EmptyState
      icon={FileText}
      badge="Under construction"
      title="AI Notes Generator"
      description="Upload a PDF to get short notes, detailed notes and key topics. Coming in Phase 3 and 4."
    />
  );
}
