import { useState } from "react";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../Card";
import Button from "../Button";
import Input from "../Input";
import { addStudySession } from "../../services/storage";

export default function LogStudyCard({ onUpdate }) {
  const [subject, setSubject] = useState("");
  const [minutes, setMinutes] = useState("");
  const [errors, setErrors] = useState({});

  function validate() {
    const next = {};
    const trimmed = subject.trim();
    const mins = Number(minutes);
    if (!trimmed) next.subject = "Subject is required.";
    else if (trimmed.length > 50) next.subject = "Keep it under 50 characters.";
    if (!Number.isInteger(mins) || mins < 1 || mins > 600) {
      next.minutes = "Enter minutes between 1 and 600.";
    }
    return next;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const ok = addStudySession({
      subject: subject.trim(),
      minutes: Number(minutes),
    });
    if (!ok) {
      toast.error("Could not save. Browser storage may be full or blocked.");
      return;
    }
    toast.success("Study session logged");
    setSubject("");
    setMinutes("");
    onUpdate();
  }

  return (
    <Card
      title="Log study session"
      description="Track the time you spent studying today"
    >
      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        <Input
          id="subject"
          label="Subject"
          placeholder="e.g. Physics"
          maxLength={50}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          error={errors.subject}
        />
        <Input
          id="minutes"
          label="Minutes"
          type="number"
          min={1}
          max={600}
          step={1}
          placeholder="e.g. 45"
          value={minutes}
          onChange={(e) => setMinutes(e.target.value)}
          error={errors.minutes}
        />
        <Button type="submit" className="w-full">
          <Plus size={16} /> Add session
        </Button>
      </form>
    </Card>
  );
}
