import { useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import api from "../api/client";
import Navbar from "../components/Navbar";

const getSpeechRecognition = () => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR ? new SR() : null;
};

const speak = (text) => {
  if (!("speechSynthesis" in window)) return;
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 1;
  utter.pitch = 1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utter);
};

const ChatPage = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [voiceSupported] = useState(() => Boolean(getSpeechRecognition()));
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);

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

  const sendText = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMessage = {
      _id: `local-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const { data } = await api.post("/ai/chat", { message: userMessage.content });
      const assistant = { _id: `assistant-${Date.now()}`, role: "assistant", content: data.reply };
      setMessages((prev) => [...prev, assistant]);
      if (ttsEnabled) speak(assistant.content);
    } catch (error) {
      toast.error(error.response?.data?.message || "Bhai thoda issue aa gaya 😅, dubara try kar");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (event) => {
    event.preventDefault();
    await sendText(input);
  };

  const startRecording = () => {
    if (!voiceSupported) return toast.error("Voice support not available in this browser.");
    if (loading) return;

    const recognition = getSpeechRecognition();
    if (!recognition) return toast.error("Voice support not available.");

    recognitionRef.current = recognition;
    recognition.lang = "en-IN";
    recognition.interimResults = true;
    recognition.continuous = false;

    let finalTranscript = "";

    recognition.onstart = () => setIsRecording(true);

    recognition.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const transcript = event.results[i][0]?.transcript || "";
        if (event.results[i].isFinal) finalTranscript += transcript;
        else interim += transcript;
      }
      setInput((finalTranscript + interim).trimStart());
    };

    recognition.onerror = () => {
      setIsRecording(false);
      toast.error("Mic error. Permission check kar lo.");
    };

    recognition.onend = async () => {
      setIsRecording(false);
      const toSend = finalTranscript.trim() || input.trim();
      if (toSend) await sendText(toSend);
    };

    try {
      recognition.start();
    } catch {
      toast.error("Mic start nahi ho paya.");
    }
  };

  const stopRecording = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // ignore
    }
  };

  const micButton = useMemo(() => {
    if (!voiceSupported) return null;
    return (
      <button
        type="button"
        onClick={isRecording ? stopRecording : startRecording}
        disabled={loading}
        className={`rounded-2xl px-4 py-3 font-medium disabled:opacity-60 ${
          isRecording ? "bg-red-500/70" : "bg-slate-900/5 hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/20"
        }`}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
      >
        <span className="inline-flex items-center gap-2">
          {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          {isRecording ? "Recording" : "Mic"}
        </span>
      </button>
    );
  }, [voiceSupported, isRecording, loading]);

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto flex h-[calc(100vh-80px)] max-w-5xl flex-col px-4 py-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Gabbru AI Agent</h1>
            <p className="text-slate-600 dark:text-slate-200">
              Friendly Hinglish study buddy for planning, doubt-solving, and strategy.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setTtsEnabled((p) => !p)}
            className="rounded-2xl bg-slate-900/5 px-4 py-3 text-sm hover:bg-slate-900/10 dark:bg-white/10 dark:hover:bg-white/20"
            aria-label="Toggle voice"
            title="AI voice"
          >
            <span className="inline-flex items-center gap-2">
              {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
              {ttsEnabled ? "Voice On" : "Voice Off"}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto rounded-3xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
          <div className="space-y-3">
            {messages.map((message) => (
              <div
                key={message._id}
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-cyan-500/30 text-slate-900 dark:bg-cyan-500/40 dark:text-white"
                    : "mr-auto bg-slate-900/5 text-slate-700 dark:bg-slate-800/60  dark:text-purple-400"
                }`}
              >
                {message.content}
              </div>
            ))}

            {loading && (
              <div className="mr-auto inline-flex items-center gap-2 rounded-2xl bg-slate-900/5 px-4 py-3 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-200">
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300 [animation-delay:120ms]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-violet-300 [animation-delay:220ms]" />
                Gabbru typing...
              </div>
            )}

            {isRecording && (
              <div className="mr-auto inline-flex items-center gap-2 rounded-2xl bg-red-500/20 px-4 py-3 text-sm text-red-100">
                <span className="h-2 w-2 animate-ping rounded-full bg-red-300" />
                Listening...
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
            className="w-full rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/30 dark:text-white dark:placeholder:text-slate-300"
          />
          {micButton}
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
