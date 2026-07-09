import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(form);
      await login(form.email, form.password);
      toast.success("Account created — welcome to Royal Villa.");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Couldn't create that account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-6 py-24">
      <p className="text-xs uppercase tracking-widest text-brass-600">First time here</p>
      <h1 className="font-display text-3xl text-ink-900 mt-1">Create an account</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <label className="block text-xs text-char-900/60">
          Name
          <input
            required
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
          />
        </label>
        <label className="block text-xs text-char-900/60">
          Email
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
          />
        </label>
        <label className="block text-xs text-char-900/60">
          Password
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-parchment-300 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brass-500"
          />
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-ink-900 py-3 text-parchment-50 font-medium hover:bg-ink-800 transition-colors disabled:opacity-50"
        >
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-sm text-char-900/60">
        Already registered?{" "}
        <Link to="/login" className="text-brass-600 underline underline-offset-2">
          Sign in
        </Link>
      </p>
    </div>
  );
}
