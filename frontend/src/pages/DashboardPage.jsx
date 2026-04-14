import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../api/client";
import Navbar from "../components/Navbar";
import PlannerCard from "../components/PlannerCard";
import Loader from "../components/Loader";
import AnalyticsDashboard from "../components/AnalyticsDashboard";

const MotionDiv = motion.div;

const DashboardPage = () => {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingPlanId, setDeletingPlanId] = useState(null);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const { data } = await api.get("/planner/get");
        setPlans(data.plans || []);
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to load study plans.");
      } finally {
        setLoading(false);
      }
    };

    fetchPlans();
  }, []);

  const handleDeletePlan = async (planId) => {
    try {
      setDeletingPlanId(planId);
      await api.delete(`/planner/${planId}`);
      setPlans((prev) => prev.filter((plan) => plan._id !== planId));
      toast.success("Plan removed successfully.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove plan.");
    } finally {
      setDeletingPlanId(null);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Your Study Dashboard</h1>
            <p className="text-slate-600 dark:text-slate-200">Track progress and review your AI generated schedules.</p>
          </div>
          <Link
            to="/planner"
            className="rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-4 py-3 text-sm font-medium"
          >
            Generate New Plan
          </Link>
        </div>

        <AnalyticsDashboard />

        {loading ? (
          <div className="rounded-2xl border border-slate-200/70 bg-white/70 p-8 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none">
            <Loader label="Fetching your plans..." />
          </div>
        ) : plans.length === 0 ? (
          <MotionDiv
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-200/70 bg-white/70 p-8 shadow-sm backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:shadow-none"
          >
            <p className="text-lg font-medium">No study plans yet.</p>
            <p className="mt-2 text-slate-600 dark:text-slate-200">Create your first personalized plan to get started.</p>
          </MotionDiv>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {plans.map((plan) => (
              <PlannerCard
                key={plan._id}
                plan={plan}
                onDelete={handleDeletePlan}
                deleting={deletingPlanId === plan._id}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardPage;
