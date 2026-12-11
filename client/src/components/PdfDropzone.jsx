import { useRef, useState } from "react";
import { FileText, FileUp, X } from "lucide-react";
import Button from "./Button";
import { formatFileSize } from "../utils/format";

const MAX_SIZE_MB = 10;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

export default function PdfDropzone({ onUpload, loading }) {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);

  function selectFile(candidate) {
    setError("");
    if (!candidate) return;

    const isPdf =
      candidate.type === "application/pdf" ||
      candidate.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setError("Only PDF files are supported.");
      return;
    }
    if (candidate.size === 0) {
      setError("This file is empty.");
      return;
    }
    if (candidate.size > MAX_SIZE_BYTES) {
      setError(`File is too large. Maximum size is ${MAX_SIZE_MB} MB.`);
      return;
    }
    setFile(candidate);
  }

  function openFilePicker() {
    if (!loading) inputRef.current?.click();
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragging(false);
    if (!loading) selectFile(e.dataTransfer.files[0]);
  }

  function handleInputChange(e) {
    selectFile(e.target.files[0]);
    e.target.value = ""; // वही file दोबारा चुनी जा सके
  }

  return (
    <div className="space-y-4">
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        onClick={openFilePicker}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openFilePicker();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600 ${
          dragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10"
            : "border-slate-300 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50"
        }`}
      >
        <div className="mb-3 rounded-2xl bg-indigo-50 p-3 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
          <FileUp size={28} />
        </div>
        <p className="font-medium">
          Drag & drop your PDF here, or{" "}
          <span className="text-indigo-600 dark:text-indigo-400">browse</span>
        </p>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Text-based PDFs only · Max {MAX_SIZE_MB} MB
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </p>
      )}

      {/* Selected file */}
      {file && (
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 p-3 sm:flex-row sm:items-center dark:border-slate-800">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <FileText size={20} className="shrink-0 text-red-500" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatFileSize(file.size)}
              </p>
            </div>
            {!loading && (
              <button
                type="button"
                onClick={() => setFile(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                aria-label="Remove selected file"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <Button onClick={() => onUpload(file)} loading={loading}>
            {loading ? "Extracting text..." : "Extract text"}
          </Button>
        </div>
      )}
    </div>
  );
}
