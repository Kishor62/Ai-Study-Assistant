import { useState } from "react";
import { Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import Card from "../components/Card";
import Button from "../components/Button";
import SegmentedControl from "../components/SegmentedControl";
import PdfDropzone from "../components/PdfDropzone";
import MaterialPreview from "../components/MaterialPreview";
import NotesSkeleton from "../components/notes/NotesSkeleton";
import NotesViewer from "../components/notes/NotesViewer";
import NotesHistory from "../components/notes/NotesHistory";
import { extractPdfText, generateNotes } from "../services/api";
import {
  addActivity,
  clearCurrentMaterial,
  deleteNote,
  getCurrentMaterial,
  getNotes,
  saveCurrentMaterial,
  saveNote,
} from "../services/storage";

const MODE_OPTIONS = [
  { value: "short", label: "Short" },
  { value: "detailed", label: "Detailed" },
];

const LANGUAGE_OPTIONS = [
  { value: "english", label: "English" },
  { value: "hindi", label: "हिंदी" },
];

export default function Notes() {
  const [material, setMaterial] = useState(getCurrentMaterial);
  const [uploading, setUploading] = useState(false);

  const [mode, setMode] = useState("short");
  const [language, setLanguage] = useState("english");
  const [generating, setGenerating] = useState(false);

  const [savedNotes, setSavedNotes] = useState(getNotes);
  const [activeNote, setActiveNote] = useState(null);

  // ---------- PDF upload ----------
  async function handleUpload(file) {
    setUploading(true);
    try {
      const data = await extractPdfText(file);
      const newMaterial = {
        fileName: file.name,
        ...data,
        uploadedAt: new Date().toISOString(),
      };

      if (!saveCurrentMaterial(newMaterial)) {
        toast.error(
          "Text extracted, but it could not be saved in browser storage.",
        );
      }
      setMaterial(newMaterial);
      addActivity({ type: "notes", title: `Uploaded ${file.name}` });
      toast.success(
        `Text extracted from ${data.pages} page${data.pages === 1 ? "" : "s"}`,
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleRemoveMaterial() {
    clearCurrentMaterial();
    setMaterial(null);
    toast.success("Study material removed");
  }

  // ---------- AI notes ----------
  async function handleGenerate() {
    setGenerating(true);
    setActiveNote(null);
    try {
      const data = await generateNotes({ text: material.text, mode, language });
      const noteInput = {
        fileName: material.fileName,
        mode: data.mode,
        language: data.language,
        notes: data.notes,
      };

      const saved = saveNote(noteInput);
      if (saved) {
        setSavedNotes(getNotes());
        setActiveNote(saved);
      } else {
        // Save न हो पाए तब भी user को notes दिखाओ
        setActiveNote({
          ...noteInput,
          id: "unsaved",
          createdAt: data.generatedAt,
        });
        toast.error(
          "Notes generated, but they could not be saved in browser storage.",
        );
      }
      toast.success("Notes ready!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setGenerating(false);
    }
  }

  function handleDeleteNote(note) {
    if (!window.confirm(`Delete "${note.notes.title}"? This cannot be undone.`))
      return;
    if (!deleteNote(note.id)) {
      toast.error("Could not delete. Please try again.");
      return;
    }
    setSavedNotes(getNotes());
    if (activeNote?.id === note.id) setActiveNote(null);
    toast.success("Note deleted");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Main column */}
      <div className="min-w-0 space-y-6 lg:col-span-2">
        {material ? (
          <MaterialPreview
            material={material}
            onRemove={handleRemoveMaterial}
          />
        ) : (
          <Card
            title="Upload study material"
            description="Upload a chapter, lecture notes or textbook PDF to get started."
          >
            <PdfDropzone onUpload={handleUpload} loading={uploading} />
          </Card>
        )}

        {material && (
          <Card
            title="Generate notes"
            description="Choose the style and language of your notes."
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
              <SegmentedControl
                label="Length"
                options={MODE_OPTIONS}
                value={mode}
                onChange={setMode}
                disabled={generating}
              />
              <SegmentedControl
                label="Language"
                options={LANGUAGE_OPTIONS}
                value={language}
                onChange={setLanguage}
                disabled={generating}
              />
              <Button
                onClick={handleGenerate}
                loading={generating}
                className="sm:ml-auto"
              >
                {!generating && <Sparkles size={16} />}
                {generating ? "Generating..." : "Generate notes"}
              </Button>
            </div>
          </Card>
        )}

        {generating && <NotesSkeleton />}
        {!generating && activeNote && <NotesViewer note={activeNote} />}
      </div>

      {/* Side column */}
      <div className="min-w-0">
        <NotesHistory
          notes={savedNotes}
          activeId={activeNote?.id}
          onSelect={setActiveNote}
          onDelete={handleDeleteNote}
        />
      </div>
    </div>
  );
}
