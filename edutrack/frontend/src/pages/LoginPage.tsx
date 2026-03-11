import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { GraduationCap, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", role: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const demoAccounts = [
    { label: "Student", email: "student@edutrack.ai", password: "password123", role: "student" },
    { label: "Faculty Mentor", email: "mentor@edutrack.ai", password: "password123", role: "faculty_mentor" },
    { label: "Company Mentor", email: "company@edutrack.ai", password: "password123", role: "company_mentor" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password, form.role || undefined);
      toast.success("Welcome back!");
    } catch (err: any) {
      toast.error(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-brand-500/8 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-white text-xl">EduTrack AI</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Welcome back</h1>
          <p className="text-slate-400">Sign in to your account</p>
        </div>

        {/* Demo quick-login */}
        <div className="card p-4 mb-6">
          <p className="text-xs text-slate-500 font-medium mb-3 uppercase tracking-wider">Quick Demo Login</p>
          <div className="flex flex-wrap gap-2">
            {demoAccounts.map(acc => (
              <button key={acc.role} onClick={() => setForm({ email: acc.email, password: acc.password, role: acc.role })}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-brand-500/20 hover:text-brand-400 border border-slate-700 hover:border-brand-500/30 text-xs text-slate-300 transition-all">
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input className="input pr-11" type={show ? "text" : "password"} placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                  {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">Role (optional)</label>
              <select className="input" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                <option value="">Auto-detect</option>
                <option value="student">Student</option>
                <option value="faculty_mentor">Faculty Mentor</option>
                <option value="company_mentor">Company Mentor</option>
              </select>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
              {loading ? "Signing in..." : <><span>Sign In</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
          <p className="text-center text-slate-500 text-sm mt-6">
            Don't have an account? <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
