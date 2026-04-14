import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/client";
import Navbar from "../components/Navbar";
import Loader from "../components/Loader";

const MotionForm = motion.form;

const PlannerPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [subjectInput, setSubjectInput] = useState("");
  const [subjects, setSubjects] = useState([]);
  const [studyHoursPerDay, setStudyHoursPerDay] = useState(3);
  const [examDate, setExamDate] = useState("");
  const [difficulty, setDifficulty] = useState("medium");

  const addSubject = () => {
    const value = subjectInput.trim();
    if (!value) return;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    setSubjects((prev) => [...prev, { id, name: value, difficulty }]);
    setSubjectInput("");
  };

  const removeSubject = (id) => {
    setSubjects((prev) => prev.filter((subject) => subject.id !== id));
  };

  const onSubmit = async (event) => {
    event.preventDefault();

    if (!subjects.length) return toast.error("Add at least one subject.");
    if (!examDate) return toast.error("Please select your exam date.");

    setLoading(true);
    try {
      await api.post("/planner/generate", {
        subjects: subjects.map(({ name, difficulty: level }) => ({
          name,
          difficulty: level,
        })),
        studyHoursPerDay: Number(studyHoursPerDay),
        examDate,
      });
      toast.success("Study plan generated successfully.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to generate study plan.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <MotionForm
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={onSubmit}
          className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-white/10"
        >
          <h1 className="text-3xl font-bold">Generate Smart Study Plan</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-200">
            Add your subjects, difficulty, and exam timeline to generate a custom AI schedule.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm text-slate-600 dark:text-slate-200">Subjects</label>
              <div className="flex gap-2">
                <input
                  value={subjectInput}
                  onChange={(event) => setSubjectInput(event.target.value)}
                  placeholder="e.g. Data Structures"
                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white dark:placeholder:text-slate-300"
                />
                <button
                  type="button"
                  onClick={addSubject}
                  className="rounded-xl bg-violet-500 px-4 py-3 font-medium"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <span
                    key={subject.id}
                    className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-3 py-1 text-sm text-slate-900 dark:bg-cyan-500/20 dark:text-white"
                  >
                    {subject.name} ({subject.difficulty})
                    <button
                      type="button"
                      onClick={() => removeSubject(subject.id)}
                      className="text-red-600 dark:text-red-300"
                    >
                      x
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-600 dark:text-slate-200">Difficulty for next subject</label>
              <select
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white"
              >
                <option className="bg-white text-slate-900 dark:bg-black dark:text-white" value="easy">
                  Easy
                </option>
                <option className="bg-white text-slate-900 dark:bg-black dark:text-white" value="medium">
                  Medium
                </option>
                <option className="bg-white text-slate-900 dark:bg-black dark:text-white" value="hard">
                  Hard
                </option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-600 dark:text-slate-200">Study hours per day</label>
              <input
                type="number"
                min={1}
                max={16}
                value={studyHoursPerDay}
                onChange={(event) => setStudyHoursPerDay(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm text-slate-600 dark:text-slate-200">Exam date</label>
              <input
                type="date"
                value={examDate}
                onChange={(event) => setExamDate(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-6 py-3 font-medium disabled:opacity-60"
          >
            {loading ? <Loader label="Generating..." /> : "Generate Plan"}
          </button>
        </MotionForm>
      </main>
    </div>
  );
};

export default PlannerPage;
