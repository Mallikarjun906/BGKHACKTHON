import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentAPI, mentorAPI } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { Plus, Briefcase, Building2, MapPin, Calendar, X } from "lucide-react";
import { fmt } from "@/lib/utils";

const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

export default function InternshipPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ company: "", role: "", domain: "", description: "", location: "", mode: "remote", stipend: "", duration: "", startDate: "", endDate: "" });
  const f = (k: string) => (e: any) => setForm(p => ({ ...p, [k]: e.target.value }));

  const { data: internRes, isLoading } = useQuery({ queryKey: ["my-internship"], queryFn: studentAPI.getMyInternship });
  const internships: any[] = (internRes as any)?.data || [];

  const submit = useMutation({
    mutationFn: studentAPI.submitInternshipRequest,
    onSuccess: () => { toast.success("Request submitted!"); qc.invalidateQueries({ queryKey: ["my-internship"] }); setModal(false); },
    onError: (e: any) => toast.error(e.message || "Failed."),
  });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title mb-1">Internship</h1>
          <p className="text-slate-400">Track and manage your internship journey</p>
        </div>
        <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Request
        </button>
      </div>

      {internships.length === 0 ? (
        <div className="card text-center py-20">
          <Briefcase className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <h3 className="font-display text-xl font-bold text-white mb-2">No Internship Yet</h3>
          <p className="text-slate-500 mb-6">Submit your first internship request to get started.</p>
          <button onClick={() => setModal(true)} className="btn-primary mx-auto flex items-center gap-2 w-fit">
            <Plus className="w-4 h-4" /> Submit Request
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {internships.map((i: any) => (
            <div key={i._id} className="card-hover p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/15 border border-brand-500/20 flex items-center justify-center shrink-0">
                    <Building2 className="w-6 h-6 text-brand-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-lg">{i.role}</h3>
                    <p className="text-brand-400 font-medium">{i.company}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-sm text-slate-500">
                      {i.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{i.location}</span>}
                      {i.mode && <span className="capitalize px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-xs">{i.mode}</span>}
                      {i.stipend > 0 && <span>₹{i.stipend?.toLocaleString()}/mo</span>}
                      {i.startDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{fmt.date(i.startDate)}</span>}
                    </div>
                  </div>
                </div>
                <span className={statusColors[i.status] || "badge"}>{i.status}</span>
              </div>
              {i.facultyMentor && (
                <div className="mt-4 pt-4 border-t border-slate-800/60 text-sm text-slate-500">
                  Faculty Mentor: <span className="text-slate-300">{i.facultyMentor.name}</span> ({i.facultyMentor.department})
                </div>
              )}
              {i.rejectionReason && (
                <div className="mt-3 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-400">
                  ❌ Reason: {i.rejectionReason}
                </div>
              )}
              {i.facultyNotes && i.status === "approved" && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-sm text-emerald-400">
                  ✅ {i.facultyNotes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-lg p-8 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-slate-300"><X className="w-5 h-5" /></button>
            <h2 className="font-display text-xl font-bold text-white mb-6">Submit Internship Request</h2>
            <form onSubmit={e => { e.preventDefault(); submit.mutate(form as any); }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2"><label className="label">Company Name *</label><input className="input" placeholder="TechCorp Solutions" value={form.company} onChange={f("company")} required /></div>
                <div className="col-span-2"><label className="label">Role / Position *</label><input className="input" placeholder="Full Stack Developer Intern" value={form.role} onChange={f("role")} required /></div>
                <div><label className="label">Domain</label><input className="input" placeholder="Software Engineering" value={form.domain} onChange={f("domain")} /></div>
                <div><label className="label">Mode</label><select className="input" value={form.mode} onChange={f("mode")}><option value="remote">Remote</option><option value="on-site">On-site</option><option value="hybrid">Hybrid</option></select></div>
                <div><label className="label">Location</label><input className="input" placeholder="Bengaluru" value={form.location} onChange={f("location")} /></div>
                <div><label className="label">Stipend (₹/mo)</label><input className="input" type="number" placeholder="15000" value={form.stipend} onChange={f("stipend")} /></div>
                <div><label className="label">Start Date</label><input className="input" type="date" value={form.startDate} onChange={f("startDate")} /></div>
                <div><label className="label">End Date</label><input className="input" type="date" value={form.endDate} onChange={f("endDate")} /></div>
                <div className="col-span-2"><label className="label">Description</label><textarea className="input resize-none h-24" placeholder="Brief description of the internship..." value={form.description} onChange={f("description")} /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submit.isPending} className="btn-primary flex-1">{submit.isPending ? "Submitting..." : "Submit Request"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
