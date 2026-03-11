import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mentorAPI } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { Users, CheckCircle, XCircle, Clock, Eye, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

export default function MentorDashboard() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [actionId, setActionId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");

  const { data: profileRes } = useQuery({ queryKey: ["mentor-profile"], queryFn: mentorAPI.getProfile });
  const { data: requestsRes, isLoading } = useQuery({ queryKey: ["internship-requests", "pending"], queryFn: () => mentorAPI.getInternshipRequests("pending") });
  const { data: studentsRes } = useQuery({ queryKey: ["mentor-students"], queryFn: () => mentorAPI.getStudents() });

  const profile: any = (profileRes as any)?.data;
  const requests: any[] = (requestsRes as any)?.data || [];
  const students: any[] = (studentsRes as any)?.data || [];

  const approve = useMutation({
    mutationFn: (d: any) => mentorAPI.approveInternship(d),
    onSuccess: (_, v) => { toast.success(v.action === "approve" ? "Internship approved! Email sent to student." : "Request rejected."); qc.invalidateQueries({ queryKey: ["internship-requests"] }); qc.invalidateQueries({ queryKey: ["mentor-students"] }); setActionId(null); setNotes(""); },
    onError: (e: any) => toast.error(e.message),
  });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">Hello, {user?.name?.split(" ")[0]} 👋</h1>
        {profile?.department && <p className="text-slate-400">{profile.designation} · {profile.department}</p>}
      </div>

      <div className="grid grid-cols-3 gap-5 mb-8">
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-white">{students.length}</p><p className="text-slate-400 text-sm mt-1">Students</p></div>
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-amber-400">{requests.length}</p><p className="text-slate-400 text-sm mt-1">Pending Requests</p></div>
        <div className="card p-6 text-center"><p className="font-display text-3xl font-bold text-brand-400">{students.filter((s: any) => s.currentInternship).length}</p><p className="text-slate-400 text-sm mt-1">Active Interns</p></div>
      </div>

      {/* Pending requests */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display text-xl font-bold text-white">Pending Approvals</h2>
          <Link to="/mentor/students" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">All students <ArrowRight className="w-3 h-3" /></Link>
        </div>
        {requests.length === 0 ? (
          <div className="card text-center py-12"><CheckCircle className="w-10 h-10 text-slate-700 mx-auto mb-3" /><p className="text-slate-500">No pending requests 🎉</p></div>
        ) : (
          <div className="space-y-4">
            {requests.map((r: any) => (
              <div key={r._id} className="card-hover p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-white">{r.student?.name}</h3>
                      <span className="text-xs font-mono text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-md">{r.student?.studentId}</span>
                    </div>
                    <p className="text-slate-300">{r.role} @ <span className="text-brand-400">{r.company}</span></p>
                    <p className="text-sm text-slate-500 mt-1">{r.location} · {r.mode} · {r.stipend ? `₹${r.stipend?.toLocaleString()}/mo` : "Unpaid"}</p>
                  </div>
                  <span className="badge-pending shrink-0">Pending</span>
                </div>
                {actionId === r._id ? (
                  <div className="mt-4 p-4 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-3">
                    <textarea className="input resize-none h-16 text-sm" placeholder="Add notes (optional)..." value={notes} onChange={e => setNotes(e.target.value)} />
                    <div className="flex gap-2">
                      <button onClick={() => approve.mutate({ internshipId: r._id, action: "approve", notes })} disabled={approve.isPending} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 transition-all text-sm font-medium">
                        <CheckCircle className="w-4 h-4" /> Approve
                      </button>
                      <button onClick={() => approve.mutate({ internshipId: r._id, action: "reject", rejectionReason: notes, notes })} disabled={approve.isPending} className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all text-sm font-medium">
                        <XCircle className="w-4 h-4" /> Reject
                      </button>
                      <button onClick={() => { setActionId(null); setNotes(""); }} className="px-4 btn-ghost text-sm">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setActionId(r._id)} className="mt-3 text-sm text-brand-400 hover:text-brand-300 flex items-center gap-1.5 transition-colors">
                    <Eye className="w-4 h-4" /> Review Request
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent students */}
      <div>
        <h2 className="font-display text-xl font-bold text-white mb-5">Recent Students</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {students.slice(0, 6).map((s: any) => (
            <Link to={`/mentor/students`} key={s._id} className="card-hover p-5 group">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold">{s.name[0]}</div>
                <div className="min-w-0"><p className="font-medium text-white truncate">{s.name}</p><p className="text-xs font-mono text-brand-400">{s.studentId}</p></div>
              </div>
              <p className="text-xs text-slate-500">{s.department} · Year {s.year}</p>
              {s.currentInternship && <p className="text-xs text-emerald-400 mt-1">🟢 {s.currentInternship.company}</p>}
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
