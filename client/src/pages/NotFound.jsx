import { Link } from "react-router-dom";
import { SearchX } from "lucide-react";
import EmptyState from "../components/EmptyState";

export default function NotFound() {
  return (
    <EmptyState
      icon={SearchX}
      title="Page not found"
      description="The page you are looking for does not exist."
    >
      <Link
        to="/"
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
      >
        Go to Dashboard
      </Link>
    </EmptyState>
  );
}
