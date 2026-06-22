import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { INDUSTRIES } from "@/lib/filters";
import { Shield } from "lucide-react";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Create account — SafeSphere" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", companyName: "", industry: "Security", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => { if (user) navigate({ to: "/dashboard" }); }, [user, navigate]);

  function set<K extends keyof typeof form>(k: K, v: string) { setForm((f) => ({ ...f, [k]: v })); }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (form.password.length < 6) { setErr("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await register(form);
      navigate({ to: "/dashboard" });
    } catch (e: any) {
      setErr(e?.message ?? "Registration failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-slate-900 text-white rounded-lg"><Shield className="w-5 h-5" /></div>
          <div>
            <div className="text-lg font-semibold">SafeSphere</div>
            <div className="text-xs text-slate-500">Operational Risk Intelligence</div>
          </div>
        </div>
        <h1 className="text-2xl font-semibold text-slate-900 mb-1">Create your account</h1>
        <p className="text-sm text-slate-500 mb-6">Start your SafeSphere workspace in seconds.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-slate-700 mb-1">Full name</label>
            <input required value={form.fullName} onChange={(e) => set("fullName", e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-slate-400" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Company name</label>
            <input required value={form.companyName} onChange={(e) => set("companyName", e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-slate-400" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Industry</label>
            <select value={form.industry} onChange={(e) => set("industry", e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:border-slate-400">
              {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Email</label>
            <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-slate-400" />
          </div>
          <div>
            <label className="block text-sm text-slate-700 mb-1">Password</label>
            <input type="password" required value={form.password} onChange={(e) => set("password", e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-slate-400" />
          </div>
          {err && <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{err}</div>}
          <button disabled={loading} type="submit"
            className="w-full bg-slate-900 text-white rounded-lg py-2.5 text-sm font-medium hover:bg-slate-800 disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="text-sm text-slate-600 mt-6 text-center">
          Already have an account?{" "}
          <Link to="/login" className="text-teal-600 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
