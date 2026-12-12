import { useState } from "react";
import { Plus, Save, X } from "lucide-react";
import Button from "../Button";
import Input from "../Input";
import { todayKey } from "../../utils/format";
import { PRIORITIES, PRIORITY_LABELS } from "../../utils/planner";

const TITLE_MAX = 100;
const SUBJECT_MAX = 50;

/**
 * एक ही form नए task और edit दोनों के लिए.
 * task मिलने पर values prefill होती हैं; onSubmit(values) true लौटाए तो
 * form reset (या बंद) हो जाता है, false पर values बनी रहती हैं.
 */
export default function TaskForm({
  task = null,
  subjects = [],
  onSubmit,
  onCancel,
}) {
  const isEditing = Boolean(task);
  // Add form और inline edit form एक साथ हो सकते हैं, इसलिए ids अलग रखते हैं
  const uid = isEditing ? `edit-${task.id}` : "new";

  const [title, setTitle] = useState(task?.title ?? "");
  const [subject, setSubject] = useState(task?.subject ?? "");
  const [dueDate, setDueDate] = useState(task?.dueDate ?? todayKey());
  const [priority, setPriority] = useState(task?.priority ?? "medium");
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    const cleanTitle = title.trim();
    const cleanSubject = subject.trim();

    if (!cleanTitle) next.title = "Title is required.";
    else if (cleanTitle.length > TITLE_MAX)
      next.title = `Keep it under ${TITLE_MAX} characters.`;

    if (!cleanSubject) next.subject = "Subject is required.";
    else if (cleanSubject.length > SUBJECT_MAX)
      next.subject = `Keep it under ${SUBJECT_MAX} characters.`;

    if (!dueDate) next.dueDate = "Pick a due date.";
    // नए task past में due नहीं हो सकते; पुराना overdue task edit करते समय छूट है
    else if (!isEditing && dueDate < todayKey())
      next.dueDate = "Due date cannot be in the past.";

    return next;
  }

  function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const saved = onSubmit({
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
    });
    if (!saved) return; // storage fail — parent ने toast दिखाया

    if (!isEditing) {
      setTitle("");
      setSubject("");
      setDueDate(todayKey());
      setPriority("medium");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3" noValidate>
      <Input
        id={`${uid}-title`}
        label="Task"
        placeholder="e.g. Revise Chapter 4 – Thermodynamics"
        maxLength={TITLE_MAX}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        error={errors.title}
      />

      <Input
        id={`${uid}-subject`}
        label="Subject"
        placeholder="e.g. Physics"
        maxLength={SUBJECT_MAX}
        list={`${uid}-subjects`}
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        error={errors.subject}
      />
      {/* पहले इस्तेमाल किए subjects suggestions की तरह */}
      <datalist id={`${uid}-subjects`}>
        {subjects.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          id={`${uid}-due`}
          label="Due date"
          type="date"
          min={isEditing ? undefined : todayKey()}
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          error={errors.dueDate}
        />

        <div>
          <label
            htmlFor={`${uid}-priority`}
            className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            Priority
          </label>
          <select
            id={`${uid}-priority`}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition-colors focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950"
          >
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="submit">
          {isEditing ? (
            <>
              <Save size={16} /> Save changes
            </>
          ) : (
            <>
              <Plus size={16} /> Add task
            </>
          )}
        </Button>
        {isEditing && (
          <Button variant="secondary" onClick={onCancel}>
            <X size={16} /> Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
