import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { companyAPI } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { useState } from "react";
import { Users, CheckCircle, ArrowRight, Building2, Star } from "lucide-react";
import { Link } from "react-router-dom";

export default function CompanyDashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [verifyModal, setVerifyModal] = useState<string | null>(null);
  const [verifyForm, setVerifyForm] = useState({ feedback: "", rating: "5" });

  const { data: internsRes, isLoading } = useQuery({ queryKey: ["company-interns"], queryFn: () => companyAPI.getInterns() });
  const interns: any[] = (internsRes as any)?.data || [];

  const verify = useMutation({
    mutationFn: (d: any) => companyAPI.verifyInternship(d),
    onSuccess: () => { toast.success("Internship verified! Completion email sent to faculty mentor."); qc.invalidateQueries({ queryKey: ["company-interns"] }); setVerifyModal(null); },
    onError: (e: any) => toast.error(e.message),
  });

  const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const active = interns.filter(i => ["approved", "ongoing"].includes(i.status));
  const completed = interns.filter(i => i.status === "completed");

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Hello, {user?.name?.split(" ")[0]} 👋</h1>
        <p className="text-slate-400">{(user as any)?.company || "Company"} Mentor Dashboard</p>
      </div>

      <div className="grid grid-cols-3 gap-5 mb-8">
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-white">{interns.length}</p><p className="text-slate-400 text-sm mt-1">Total Interns</p></div>
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-brand-400">{active.length}</p><p className="text-slate-400 text-sm mt-1">Active</p></div>
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-emerald-400">{completed.length}</p><p className="text-slate-400 text-sm mt-1">Completed</p></div>
      </div>

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-xl font-bold text-white">Assigned Interns</h2>
        <Link to="/company/interns" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
      </div>

      {interns.length === 0 ? (
        <div className="card text-center py-20"><Users className="w-14 h-14 text-slate-700 mx-auto mb-4" /><p className="text-slate-500">No interns assigned yet</p></div>
      ) : (
        <div className="space-y-4">
          {interns.slice(0, 8).map((i: any) => (
            <div key={i._id} className="card-hover p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">{i.student?.name?.[0]}</div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white">{i.student?.name}</h3>
                      <span className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md">{i.student?.studentId}</span>
                    </div>
                    <p className="text-slate-300 text-sm">{i.role}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{i.student?.college} · {i.student?.department}</p>
                    {i.student?.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {i.student.skills.slice(0, 4).map((s: string) => <span key={s} className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400">{s}</span>)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className={statusColors[i.status] || "badge"}>{i.status}</span>
                  {["approved", "ongoing"].includes(i.status) && (
                    <button onClick={() => { setVerifyModal(i._id); setVerifyForm({ feedback: "", rating: "5" }); }} className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors">
                      <CheckCircle className="w-3 h-3" /> Mark Complete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verify modal */}
      {verifyModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-8">
            <h2 className="font-display text-xl font-bold text-white mb-6">Verify Internship Completion</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Rating</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(n => (
                    <button key={n} type="button" onClick={() => setVerifyForm(p => ({ ...p, rating: String(n) }))} className={`w-10 h-10 rounded-xl border transition-all flex items-center justify-center text-sm font-bold ${Number(verifyForm.rating) >= n ? "bg-amber-500/20 border-amber-500/40 text-amber-400" : "bg-slate-800 border-slate-700 text-slate-600"}`}>
                      <Star className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Final Feedback</label>
                <textarea className="input resize-none h-24" placeholder="Feedback on the intern's performance..." value={verifyForm.feedback} onChange={e => setVerifyForm(p => ({ ...p, feedback: e.target.value }))} />
              </div>
              <div className="flex gap-3">
                <button onClick={() => setVerifyModal(null)} className="btn-secondary flex-1">Cancel</button>
                <button onClick={() => verify.mutate({ internshipId: verifyModal, feedback: verifyForm.feedback, rating: Number(verifyForm.rating) })} disabled={verify.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" /> {verify.isPending ? "Verifying..." : "Confirm Completion"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
