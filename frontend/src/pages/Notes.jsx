import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import api from "../api/client";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";

const MotionDiv = motion.div;

const NoteModal = ({ open, initial, saving, onClose, onSave }) => {
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <MotionDiv
        initial={{ opacity: 0, y: 10, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        className="w-full max-w-2xl rounded-3xl border border-slate-200/70 bg-white/90 p-5 text-slate-900 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-slate-950/70 dark:text-white"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{initial?._id ? "Edit Note" : "New Note"}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 hover:bg-slate-900/5 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-300"
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your note..."
            rows={10}
            className="w-full resize-none rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-300"
          />
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl px-4 py-2 hover:bg-slate-900/5 dark:hover:bg-white/10"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => onSave({ title: title.trim(), content: content.trim() })}
            className="rounded-2xl bg-linear-to-r from-violet-500 to-cyan-500 px-5 py-2 font-medium disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </MotionDiv>
    </div>
  );
};

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeNote, setActiveNote] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const sortedNotes = useMemo(() => notes, [notes]);

  const fetchNotes = async () => {
    try {
      const { data } = await api.get("/notes/get");
      setNotes(data.notes || []);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to load notes.");
    }
  };

  useEffect(() => {
    const run = async () => {
      try {
        await fetchNotes();
      } finally {
        setLoading(false);
      }
    };
    run();
  }, []);

  const openNew = () => {
    setActiveNote(null);
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setActiveNote(note);
    setModalOpen(true);
  };

  const save = async ({ title, content }) => {
    if (!title) return toast.error("Title required.");
    if (!content) return toast.error("Content required.");

    setSaving(true);
    try {
      if (activeNote?._id) {
        const { data } = await api.put("/notes/update", { id: activeNote._id, title, content });
        setNotes((prev) => prev.map((n) => (n._id === data.note._id ? data.note : n)));
        toast.success("Note updated.");
      } else {
        const { data } = await api.post("/notes/create", { title, content });
        setNotes((prev) => [data.note, ...prev]);
        toast.success("Note created.");
      }
      setModalOpen(false);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data?.errors?.[0]?.msg || "Failed to save note.";
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    setDeletingId(id);
    try {
      await api.delete("/notes/delete", { data: { id } });
      setNotes((prev) => prev.filter((n) => n._id !== id));
      toast.success("Note deleted.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete note.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notes</h1>
            <p className="text-slate-600 dark:text-slate-200">Save ideas, summaries, and revision points.</p>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-4 py-3 text-sm font-medium"
          >
            <Plus className="h-4 w-4" />
            New Note
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-8 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
            <Loader label="Loading notes..." />
          </div>
        ) : sortedNotes.length === 0 ? (
          <MotionDiv
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200/70 bg-white/70 p-8 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none"
          >
            <p className="text-lg font-medium">No notes yet.</p>
            <p className="mt-2 text-slate-600 dark:text-slate-200">Click “New Note” to create your first note.</p>
          </MotionDiv>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {sortedNotes.map((note) => (
              <MotionDiv
                key={note._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-slate-200/70 bg-white/70 p-5 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-lg font-bold">{note.title}</h3>
                    <p className="mt-1 line-clamp-4 text-sm text-slate-600 dark:text-slate-200">{note.content}</p>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(note)}
                      className="rounded-xl p-2 hover:bg-slate-900/5 dark:hover:bg-white/10"
                      aria-label="Edit note"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(note._id)}
                      disabled={deletingId === note._id}
                      className="rounded-xl p-2 hover:bg-slate-900/5 dark:hover:bg-white/10 disabled:opacity-60"
                      aria-label="Delete note"
                    >
                      <Trash2 className="h-4 w-4 text-red-600 dark:text-red-300" />
                    </button>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500 dark:text-slate-300">
                  Updated: {note.updatedAt ? new Date(note.updatedAt).toLocaleString("en-IN") : "-"}
                </p>
              </MotionDiv>
            ))}
          </div>
        )}
      </main>

      <AnimatePresence>
        <NoteModal
          key={activeNote?._id || "new"}
          open={modalOpen}
          initial={activeNote}
          saving={saving}
          onClose={() => setModalOpen(false)}
          onSave={save}
        />
      </AnimatePresence>
    </div>
  );
};

export default Notes;

