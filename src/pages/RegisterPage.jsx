import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name must be at least 2 characters.");
    if (!/\S+@\S+\.\S+/.test(form.email)) return toast.error("Enter a valid email.");
    if (form.password.length < 6) return toast.error("Password must be at least 6 characters.");

    try {
      await register(form);
      toast.success("Account created successfully.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <motion.form
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl border border-white/20 bg-white/10 p-8 text-white shadow-2xl backdrop-blur-xl"
      >
        <h1 className="text-3xl font-bold">Create your account</h1>
        <p className="mt-2 text-sm text-slate-200">Start building your AI-powered study routine.</p>
        <div className="mt-6 space-y-4">
          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={onChange}
            className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 outline-none placeholder:text-slate-300 focus:ring-2 focus:ring-violet-400"
          />
          <input
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={onChange}
            className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 outline-none placeholder:text-slate-300 focus:ring-2 focus:ring-violet-400"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={onChange}
            className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 outline-none placeholder:text-slate-300 focus:ring-2 focus:ring-violet-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-linear-to-r from-violet-500 to-cyan-500 px-4 py-3 font-medium transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? <Loader label="Creating account..." /> : "Sign up"}
          </button>
        </div>
        <p className="mt-5 text-sm text-slate-200">
          Already have an account?{" "}
          <Link className="font-medium text-violet-300 hover:underline" to="/login">
            Login
          </Link>
        </p>
      </motion.form>
    </div>
  );
};

export default RegisterPage;
