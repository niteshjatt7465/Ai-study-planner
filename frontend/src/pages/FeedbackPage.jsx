import { useState } from "react";
import toast from "react-hot-toast";
import Navbar from "../components/Navbar";
import api from "../api/client";

const FeedbackPage = () => {
  const [message, setMessage] = useState("");
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    if (message.trim().length < 5) {
      return toast.error("Feedback thoda detail me do (minimum 5 chars).");
    }

    setLoading(true);
    try {
      await api.post("/feedback/submit", { message, rating });
      toast.success("Feedback admin tak pahunch gaya.");
      setMessage("");
      setRating(5);
    } catch (error) {
      toast.error(error.response?.data?.message || "Feedback submit nahi ho paya.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <form
          onSubmit={onSubmit}
          className="rounded-3xl border border-slate-200/70 bg-white/70 p-6 shadow-xl backdrop-blur-xl dark:border-white/20 dark:bg-white/10"
        >
          <h1 className="text-3xl font-bold">Share Feedback</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-200">
            App experience, bugs, suggestions - sab yahan batao.
          </p>

          <div className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm text-slate-600 dark:text-slate-200">Rating</label>
              <select
                value={rating}
                onChange={(event) => setRating(Number(event.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none dark:border-white/20 dark:bg-black/20 dark:text-white"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Okay</option>
                <option value={2}>2 - Needs improvement</option>
                <option value={1}>1 - Poor</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-slate-600 dark:text-slate-200">Message</label>
              <textarea
                rows={6}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 dark:border-white/20 dark:bg-black/20 dark:text-white dark:placeholder:text-slate-300"
                placeholder="Bhai app me ye feature add karo..."
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-5 py-3 font-medium disabled:opacity-60"
            >
              {loading ? "Submitting..." : "Submit Feedback"}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default FeedbackPage;
