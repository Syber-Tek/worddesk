import React, { useState } from "react";
import { Plus, CloseSquare, Delete } from "react-iconly";

const SECTION_LABELS = [
  "Verse",
  "Chorus",
  "Bridge",
  "Tag",
  "Outro",
  "Intro",
  "Interlude",
];

const emptySection = () => ({ label: "Verse", text: "" });

// Authoring a song with tagged sections. Sections are saved into the lyrics as
// [Verse 1] style tags, so the existing hymn importer and deck builder do the
// rest: no new database schema, and the quick-jump pills light up for free.
export default function SongEditorModal({ open, onClose, onSaved, themeMode }) {
  const isLight = themeMode === "light";
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [sections, setSections] = useState([emptySection()]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const inputCls = `w-full border rounded px-3 py-2 text-xs outline-none focus:border-accent ${
    isLight
      ? "bg-[#F3F4F6] border-[#E5E7EB] text-[#111827] placeholder-[#9CA3AF]"
      : "bg-[#1C1D21] border-[#2A2C31] text-text-primary placeholder-[#6B6C73]"
  }`;
  const labelCls = `text-[11px] block mb-1 font-semibold ${isLight ? "text-[#4B5563]" : "text-[#9B9CA3]"}`;

  const updateSection = (index, patch) =>
    setSections((prev) =>
      prev.map((section, i) => (i === index ? { ...section, ...patch } : section)),
    );

  const save = async () => {
    setError("");
    if (!title.trim()) {
      setError("Give the song a title");
      return;
    }
    if (!sections.some((section) => section.text.trim())) {
      setError("Write at least one section");
      return;
    }
    setSaving(true);
    try {
      const result = await window.api.saveCustomSong({ title, author, sections });
      if (!result || !result.success) {
        setError((result && result.message) || "Could not save the song");
        return;
      }
      setTitle("");
      setAuthor("");
      setSections([emptySection()]);
      if (onSaved) onSaved(result);
      if (onClose) onClose();
    } catch (err) {
      setError(String((err && err.message) || err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 backdrop-blur-sm flex items-center justify-center z-50 p-4 ${
        isLight ? "bg-black/30" : "bg-bg/60"
      }`}
    >
      <div
        className={`border rounded-xl max-w-lg w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto ${
          isLight
            ? "bg-[#FFFFFF] border-[#E5E7EB] text-[#111827]"
            : "bg-[#151619] border-[#2A2C31] text-text-primary"
        }`}
      >
        <div
          className={`flex justify-between items-center border-b pb-3 ${
            isLight ? "border-[#E5E7EB]" : "border-[#2A2C31]"
          }`}
        >
          <h3 className="text-sm font-bold text-accent flex items-center gap-2">
            <Plus set="bold" primaryColor="#D4A94A" size="small" /> New Song
          </h3>
          <button
            onClick={onClose}
            className={`transition cursor-pointer ${
              isLight
                ? "text-[#6B7280] hover:text-[#111827]"
                : "text-[#6B6C73] hover:text-text-primary"
            }`}
          >
            <CloseSquare set="light" primaryColor="currentColor" size="medium" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Song Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Goodness of God"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Author / Composer (optional)</label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Jenn Johnson"
              className={inputCls}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className={`${labelCls} mb-0`}>Sections</label>
            <button
              type="button"
              onClick={() => setSections((prev) => [...prev, emptySection()])}
              className={`text-[11px] font-semibold px-2 py-1 rounded transition cursor-pointer ${
                isLight
                  ? "bg-[#E5E7EB] text-[#4B5563] hover:text-[#111827]"
                  : "bg-[#24262B] text-[#9B9CA3] hover:text-text-primary"
              }`}
            >
              + Add Section
            </button>
          </div>

          {sections.map((section, index) => (
            <div
              key={index}
              className={`rounded border p-2.5 space-y-2 ${
                isLight
                  ? "border-[#E5E7EB] bg-[#F9FAFB]"
                  : "border-[#2A2C31] bg-[#1C1D21]"
              }`}
            >
              <div className="flex items-center gap-2">
                <select
                  value={section.label}
                  onChange={(e) => updateSection(index, { label: e.target.value })}
                  className={`${inputCls} max-w-40`}
                >
                  {SECTION_LABELS.map((label) => (
                    <option key={label} value={label}>
                      {label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setSections((prev) =>
                      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev,
                    )
                  }
                  disabled={sections.length === 1}
                  className={`ml-auto text-[11px] px-2 py-1 rounded transition cursor-pointer disabled:opacity-40 ${
                    isLight
                      ? "text-[#6B7280] hover:text-red-500"
                      : "text-[#6B6C73] hover:text-red-400"
                  }`}
                >
                  <Delete set="light" primaryColor="currentColor" size="small" />
                </button>
              </div>
              <textarea
                rows={3}
                value={section.text}
                onChange={(e) => updateSection(index, { text: e.target.value })}
                placeholder="Lyrics for this section..."
                className={inputCls}
              />
            </div>
          ))}
        </div>

        {error && <p className="text-[11px] text-red-400 font-semibold">{error}</p>}

        <div
          className={`flex justify-end gap-2 pt-2 border-t ${
            isLight ? "border-[#E5E7EB]" : "border-[#2A2C31]"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`px-3 py-1.5 rounded text-xs font-medium transition ${
              isLight
                ? "bg-[#E5E7EB] text-[#4B5563] hover:text-[#111827]"
                : "bg-[#24262B] text-[#9B9CA3] hover:text-text-primary"
            }`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="px-4 py-1.5 bg-accent text-bg font-bold rounded text-xs shadow hover:bg-accent/90 transition disabled:opacity-50 cursor-pointer"
          >
            {saving ? "Saving..." : "Save Song"}
          </button>
        </div>
      </div>
    </div>
  );
}
