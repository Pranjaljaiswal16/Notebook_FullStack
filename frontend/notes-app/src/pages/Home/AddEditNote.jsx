import TagInput from "../../components/Input/TagInput";
import { useState } from "react";
import { MdClose } from "react-icons/md";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

const AddEditNote = ({ onClose, onSaved, noteData, type }) => {
  const [title, setTitle] = useState(noteData?.title || "");
  const [content, setContent] = useState(noteData?.content || "");
  const [tags, setTags] = useState(noteData?.tags || []);
  const [error, setError] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const handleSaveNote = async () => {
    if (!title.trim() || !content.trim()) {
      setError("Please enter both a title and content.");
      return;
    }

    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      setError("Please log in before saving notes.");
      return;
    }

    setError(null);
    setIsSaving(true);
    try {
      const isEditing = type === "edit";
      const response = await fetch(
        isEditing
          ? `${API_BASE_URL}/edit-note/${noteData._id}`
          : `${API_BASE_URL}/add-note`,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ title, content, tags }),
        },
      );
      const result = await response.json();
      if (!response.ok) {
        setError(result.message || "Could not save the note.");
        return;
      }

      onSaved();
      onClose();
    } catch {
      setError("Could not connect to the server. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Close editor"
        className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-slate-100"
        onClick={onClose}
      >
        <MdClose className="text-xl text-slate-400" />
      </button>

      <div className="flex flex-col gap-2">
        <label className="input-label font-semibold tracking-wider">TITLE</label>
        <input
          type="text"
          className="w-full border-b border-slate-200 bg-transparent py-2 text-xl font-semibold text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-300 focus:border-blue-400 sm:text-2xl"
          placeholder="Go to GYM At 5"
          value={title}
          onChange={({ target }) => setTitle(target.value)}
        />
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <label className="input-label font-semibold tracking-wider">CONTENT</label>
        <textarea
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-4 focus:ring-blue-100"
          placeholder="Content"
          value={content}
          onChange={({ target }) => setContent(target.value)}
          rows={10}
        />
      </div>

      <div className="mt-3">
        <label className="input-label font-semibold tracking-wider">TAGS</label>
        <TagInput tags={tags} setTags={setTags} />
      </div>

      {error && <p className="text-red-500 text-xs pt-4">{error}</p>}

      <button
        className="btn-primary mt-5 p-3 font-medium"
        onClick={handleSaveNote}
        disabled={isSaving}
      >
        {isSaving ? "SAVING..." : type === "edit" ? "SAVE CHANGES" : "ADD NOTE"}
      </button>
    </div>
  );
};

export default AddEditNote;
