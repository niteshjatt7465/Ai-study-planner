import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import api from "../api/client";
import Navbar from "../components/Navbar";

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await api.get("/ai/history");
        setMessages(data.history || []);
      } catch {
        toast.error("Chat history load nahi ho payi.");
      }
    };

    fetchHistory();
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (event) => {
    event.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = {
      _id: `local-${Date.now()}`,
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await api.post("/ai/chat", { message: userMessage.content });
      setMessages((prev) => [
        ...prev,
        { _id: `assistant-${Date.now()}`, role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      toast.error(error.response?.data?.message || "Bhai thoda issue aa gaya 😅, dubara try kar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white">
      <Navbar />
      <main className="mx-auto flex h-[calc(100vh-80px)] max-w-5xl flex-col px-4 py-6">
        <div className="mb-4">
          <h1 className="text-3xl font-bold">Gabbru AI Agent</h1>
          <p className="text-slate-200">Friendly Hinglish study buddy for planning, doubt-solving, and strategy.</p>
        </div>

        <div className="flex-1 overflow-y-auto rounded-3xl border border-white/20 bg-white/10 p-4 backdrop-blur-xl">
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-cyan-500/40 text-white"
                    : "mr-auto bg-slate-800/60  text-purple-400"
                }`}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="mr-auto inline-flex items-center gap-2 rounded-2xl bg-slate-800/60 px-4 py-3 text-sm text-slate-200">
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300 [animation-delay:120ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300 [animation-delay:220ms]" />
                Gabbru typing...
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <form onSubmit={sendMessage} className="mt-4 flex gap-2">
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Bhai aaj kya padhun? Ya motivation de..."
            className="w-full rounded-2xl border border-white/20 bg-black/30 px-4 py-3 outline-none placeholder:text-slate-300 focus:ring-2 focus:ring-violet-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-2xl bg-linear-to-r from-violet-500 to-cyan-500 px-5 py-3 font-medium disabled:opacity-60"
          >
            Send
          </button>
        </form>
      </main>
    </div>
  );
};

export default ChatPage;
