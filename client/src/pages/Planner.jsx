import { useState } from "react";
import { CalendarCheck } from "lucide-react";
import toast from "react-hot-toast";
import Button from "../components/Button";
import Card from "../components/Card";
import EmptyState from "../components/EmptyState";
import PlannerFilters from "../components/planner/PlannerFilters";
import ProgressCard from "../components/planner/ProgressCard";
import TaskForm from "../components/planner/TaskForm";
import TaskItem from "../components/planner/TaskItem";
import {
  addTask,
  deleteTask,
  getTasks,
  toggleTask,
  updateTask,
} from "../services/storage";
import { todayKey } from "../utils/format";
import { countByFilter, matchesFilter, sortTasks } from "../utils/planner";

const STORAGE_ERROR = "Could not save. Browser storage may be full or blocked.";

const EMPTY_STATES = {
  today: {
    title: "Nothing due today",
    description: "Add a task for today, or enjoy the free time.",
  },
  upcoming: {
    title: "No upcoming tasks",
    description: "Tasks with a future due date will show up here.",
  },
  overdue: {
    title: "Nothing overdue",
    description: "You are all caught up. Nice work!",
  },
  completed: {
    title: "No completed tasks yet",
    description: "Tick a task off and it will appear here.",
  },
  all: {
    title: "No tasks yet",
    description: "Add your first task with the form above.",
  },
};

export default function Planner() {
  const [tasks, setTasks] = useState(getTasks);
  const [filter, setFilter] = useState("today");
  const [subject, setSubject] = useState("all");
  const [editingId, setEditingId] = useState(null);

  const today = todayKey();
  const subjects = [...new Set(tasks.map((task) => task.subject))].sort(
    (a, b) => a.localeCompare(b),
  );

  // Counts भी subject filter के हिसाब से, वरना tab numbers गुमराह करेंगे
  const subjectTasks =
    subject === "all"
      ? tasks
      : tasks.filter((task) => task.subject === subject);
  const counts = countByFilter(subjectTasks, today);
  const visibleTasks = sortTasks(
    subjectTasks.filter((task) => matchesFilter(task, filter, today)),
  );

  function handleAdd(values) {
    if (!addTask(values)) {
      toast.error(STORAGE_ERROR);
      return false;
    }
    setTasks(getTasks());
    toast.success("Task added");
    return true;
  }

  function handleUpdate(id, values) {
    if (!updateTask(id, values)) {
      toast.error(STORAGE_ERROR);
      return false;
    }
    setTasks(getTasks());
    setEditingId(null);
    toast.success("Task updated");
    return true;
  }

  function handleToggle(id) {
    const updated = toggleTask(id);
    if (!updated) {
      toast.error(STORAGE_ERROR);
      return;
    }
    setTasks(getTasks());
    if (updated.done) toast.success("Task completed");
  }

  function handleDelete(task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    if (!deleteTask(task.id)) {
      toast.error(STORAGE_ERROR);
      return;
    }
    if (editingId === task.id) setEditingId(null);
    setTasks(getTasks());
    toast.success("Task deleted");
  }

  const emptyState = EMPTY_STATES[filter] ?? EMPTY_STATES.all;
  const hiddenBySubject = subject !== "all" && tasks.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Study planner</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Plan what to study, set due dates, and tick tasks off as you finish
          them.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Add a task" description="What do you want to finish?">
          <TaskForm subjects={subjects} onSubmit={handleAdd} />
        </Card>
        <ProgressCard tasks={tasks} today={today} />
      </div>

      <div className="space-y-3">
        <PlannerFilters
          filter={filter}
          counts={counts}
          onFilterChange={setFilter}
          subjects={subjects}
          subject={subject}
          onSubjectChange={setSubject}
        />

        {visibleTasks.length === 0 ? (
          <EmptyState
            icon={CalendarCheck}
            title={hiddenBySubject ? "No tasks for this subject" : emptyState.title}
            description={
              hiddenBySubject
                ? "Try another subject, or clear the subject filter."
                : emptyState.description
            }
          >
            {hiddenBySubject && (
              <Button variant="secondary" onClick={() => setSubject("all")}>
                Show all subjects
              </Button>
            )}
          </EmptyState>
        ) : (
          <ul className="space-y-2">
            {visibleTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                today={today}
                subjects={subjects}
                editing={editingId === task.id}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={setEditingId}
                onCancelEdit={() => setEditingId(null)}
                onSubmitEdit={handleUpdate}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
