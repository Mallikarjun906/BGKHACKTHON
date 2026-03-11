import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { GraduationCap, Eye, EyeOff, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student", college: "", department: "", year: "", company: "" });
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const f = (k: string) => (e: any) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({ ...form, year: form.year ? Number(form.year) : undefined });
      toast.success("Account created! Welcome to EduTrack AI.");
    } catch (err: any) {
      toast.error(err.message || "Registration failed.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-purple-500/8 rounded-full blur-3xl" />
      </div>
      <div className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-white text-xl">EduTrack AI</span>
          </Link>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Create account</h1>
          <p className="text-slate-400">Start your journey today</p>
        </div>
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={f("role")}>
                <option value="student">Student</option>
                <option value="faculty_mentor">Faculty Mentor</option>
                <option value="company_mentor">Company Mentor</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full Name</label>
                <input className="input" placeholder="Rahul Verma" value={form.name} onChange={f("name")} required />
              </div>
              <div className="col-span-2">
                <label className="label">Email</label>
                <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={f("email")} required />
              </div>
              <div className="col-span-2">
                <label className="label">Password</label>
                <div className="relative">
                  <input className="input pr-11" type={show ? "text" : "password"} placeholder="Min 6 characters" value={form.password} onChange={f("password")} required minLength={6} />
                  <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
                    {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              {form.role === "student" && <>
                <div>
                  <label className="label">College</label>
                  <input className="input" placeholder="IIT Mumbai" value={form.college} onChange={f("college")} />
                </div>
                <div>
                  <label className="label">Year</label>
                  <select className="input" value={form.year} onChange={f("year")}>
                    <option value="">Select</option>
                    {[1,2,3,4,5].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
              </>}
              {form.role === "faculty_mentor" && <>
                <div>
                  <label className="label">Department</label>
                  <input className="input" placeholder="Computer Science" value={form.department} onChange={f("department")} required />
                </div>
                <div>
                  <label className="label">College</label>
                  <input className="input" placeholder="IIT Mumbai" value={form.college} onChange={f("college")} />
                </div>
              </>}
              {form.role === "company_mentor" && <>
                <div className="col-span-2">
                  <label className="label">Company Name</label>
                  <input className="input" placeholder="TechCorp Solutions" value={form.company} onChange={f("company")} required />
                </div>
                <div className="col-span-2">
                  <label className="label">Department</label>
                  <input className="input" placeholder="Engineering" value={form.department} onChange={f("department")} />
                </div>
              </>}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? "Creating account..." : <><span>Create Account</span><ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>
          <p className="text-center text-slate-500 text-sm mt-6">
            Already have an account? <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
