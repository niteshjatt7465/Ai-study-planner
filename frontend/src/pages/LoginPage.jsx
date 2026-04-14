import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const MotionForm = motion.form;

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!/\S+@\S+\.\S+/.test(form.email)) return toast.error("Enter a valid email.");
    if (!form.password) return toast.error("Password is required.");

    try {
      await login(form);
      toast.success("Welcome back.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Login failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <MotionForm
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl border border-slate-200/70 bg-white/80 p-8 text-slate-900 shadow-2xl backdrop-blur-xl dark:border-white/20 dark:bg-white/10 dark:text-white"
      >
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-200">Log in to continue your study streak.</p>
        <div className="mt-6 space-y-4">
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white dark:placeholder:text-slate-300"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3 text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-violet-400 dark:border-white/20 dark:bg-black/20 dark:text-white dark:placeholder:text-slate-300"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-4 py-3 font-medium transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader label="Logging in..." /> : "Login"}
          </button>
        </div>
        <p className="mt-5 text-sm text-slate-600 dark:text-slate-200">
          New user?{" "}
          <Link className="font-medium text-violet-300 hover:underline" to="/register">
            Create account
          </Link>
        </p>
      </MotionForm>
    </div>
  );
};

export default LoginPage;
