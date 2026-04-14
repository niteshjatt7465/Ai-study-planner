import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { BarChart3, MessageCircle, NotebookPen } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api from "../api/client";

const MotionSection = motion.section;

const StatCard = ({ icon: Icon, label, value }) => {
  const IconComponent = Icon;

  return (
    <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-white/10 p-2">
          <IconComponent className="h-5 w-5 text-violet-300" />
        </span>
        <div>
          <p className="text-sm text-slate-600 dark:text-slate-200">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );
};

const AnalyticsDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const daily = useMemo(() => overview?.daily || [], [overview]);

  useEffect(() => {
    const run = async () => {
      try {
        const { data } = await api.get("/analytics/overview");
        setOverview(data);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    };

    run();
  }, []);

  const totalActivity = useMemo(() => {
    if (!daily.length) return [];
    return daily.map((row) => ({
      day: row.day,
      activity: (row.plans || 0) + (row.notes || 0),
    }));
  }, [daily]);

  const chatUsageDaily = useMemo(() => {
    if (!daily.length) return [];
    return daily.map((row) => ({
      day: row.day,
      chats: row.chats || 0,
    }));
  }, [daily]);

  return (
    <MotionSection initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
      <div className="mb-3 flex items-end justify-between">
        <div>
          <h2 className="text-xl font-bold">Analytics</h2>
          <p className="text-sm text-slate-600 dark:text-slate-200">
            {overview?.lastActivity ? `Last activity: ${new Date(overview.lastActivity).toLocaleString("en-IN")}` : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <StatCard
          icon={BarChart3}
          label="Total Plans"
          value={loading ? "..." : overview?.totalStudyPlansCreated ?? 0}
        />
        <StatCard icon={NotebookPen} label="Notes Count" value={loading ? "..." : overview?.totalNotes ?? 0} />
        <StatCard icon={MessageCircle} label="Chat Usage" value={loading ? "..." : overview?.chatUsageCount ?? 0} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
          <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-200">Study activity (last 7 days)</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={totalActivity}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.6)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(255,255,255,0.6)" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="activity" fill="rgba(34,211,238,0.55)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-4 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
          <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-200">Daily chat usage (last 7 days)</p>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chatUsageDaily}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="day" stroke="rgba(255,255,255,0.6)" tick={{ fontSize: 12 }} />
                <YAxis stroke="rgba(255,255,255,0.6)" tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip />
                <Line type="monotone" dataKey="chats" stroke="rgba(167,139,250,0.9)" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </MotionSection>
  );
};

export default AnalyticsDashboard;
