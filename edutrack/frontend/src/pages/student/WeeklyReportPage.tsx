import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentAPI } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { Plus, FileText, CheckCircle, Clock, X, ChevronDown, ChevronUp } from "lucide-react";

export default function WeeklyReportPage() {
  const qc = useQueryClient();
  const [modal, setModal] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [form, setForm] = useState({ internshipId: "", weekNumber: "", tasksCompleted: "", skillsLearned: "", problemsFaced: "", learningsSummary: "", nextWeekPlan: "", hoursWorked: "", progressPercentage: "" });
  const f = (k: string) => (e: any) => setForm(p => ({ ...p, [k]: e.target.value }));

  const { data: reportsRes, isLoading } = useQuery({ queryKey: ["my-reports"], queryFn: studentAPI.getMyReports });
  const { data: internRes } = useQuery({ queryKey: ["my-internship"], queryFn: studentAPI.getMyInternship });

  const reports: any[] = (reportsRes as any)?.data || [];
  const internships: any[] = ((internRes as any)?.data || []).filter((i: any) => ["approved", "ongoing"].includes(i.status));
  const activeInternship = internships[0];

  const submit = useMutation({
    mutationFn: studentAPI.submitWeeklyReport,
    onSuccess: () => { toast.success("Report submitted!"); qc.invalidateQueries({ queryKey: ["my-reports"] }); setModal(false); setForm({ internshipId: "", weekNumber: "", tasksCompleted: "", skillsLearned: "", problemsFaced: "", learningsSummary: "", nextWeekPlan: "", hoursWorked: "", progressPercentage: "" }); },
    onError: (e: any) => toast.error(e.message || "Failed."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit.mutate({
      ...form, weekNumber: Number(form.weekNumber), hoursWorked: form.hoursWorked ? Number(form.hoursWorked) : undefined,
      progressPercentage: form.progressPercentage ? Number(form.progressPercentage) : undefined,
      skillsLearned: form.skillsLearned.split(",").map(s => s.trim()).filter(Boolean),
      internshipId: form.internshipId || activeInternship?._id,
    });
  };

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="section-title mb-1">Weekly Reports</h1><p className="text-slate-400">Document your weekly progress and learnings</p></div>
        {activeInternship && (
          <button onClick={() => setModal(true)} className="btn-primary flex items-center gap-2 text-sm"><Plus className="w-4 h-4" /> Submit Report</button>
        )}
      </div>

      {!activeInternship && (
        <div className="card p-6 mb-6 border-amber-500/20 bg-amber-500/5">
          <p className="text-amber-400 text-sm">⚠️ You need an approved internship to submit reports.</p>
        </div>
      )}

      {reports.length === 0 ? (
        <div className="card text-center py-20">
          <FileText className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <h3 className="font-display text-xl font-bold text-white mb-2">No Reports Yet</h3>
          <p className="text-slate-500">Submit your first weekly report once your internship is approved.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {[...reports].reverse().map((r: any) => (
            <div key={r._id} className="card overflow-hidden">
              <button className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-800/30 transition-colors" onClick={() => setExpanded(expanded === r._id ? null : r._id)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/20 flex items-center justify-center text-brand-400 font-mono font-bold text-sm">W{r.weekNumber}</div>
                  <div>
                    <p className="font-medium text-white">{r.tasksCompleted.slice(0, 60)}{r.tasksCompleted.length > 60 ? "..." : ""}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{r.skillsLearned?.length || 0} skills • {r.hoursWorked || 0}h worked</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {r.status === "reviewed" ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-amber-400" />}
                  {expanded === r._id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>
              </button>
              {expanded === r._id && (
                <div className="px-5 pb-5 border-t border-slate-800/60 pt-4 space-y-4 animate-fade-in">
                  {r.skillsLearned?.length > 0 && (
                    <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Skills Learned</p>
                      <div className="flex flex-wrap gap-2">{r.skillsLearned.map((s: string) => <span key={s} className="px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs">{s}</span>)}</div>
                    </div>
                  )}
                  <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Learning Summary</p><p className="text-sm text-slate-300">{r.learningsSummary}</p></div>
                  {r.problemsFaced && <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Problems Faced</p><p className="text-sm text-slate-300">{r.problemsFaced}</p></div>}
                  {r.nextWeekPlan && <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Next Week Plan</p><p className="text-sm text-slate-300">{r.nextWeekPlan}</p></div>}
                  {r.facultyFeedback && <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"><p className="text-xs text-emerald-400 font-medium mb-1">Faculty Feedback</p><p className="text-sm text-emerald-300">{r.facultyFeedback}</p></div>}
                  {r.companyFeedback && <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20"><p className="text-xs text-blue-400 font-medium mb-1">Company Feedback</p><p className="text-sm text-blue-300">{r.companyFeedback}</p></div>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-lg p-8 relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => setModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-slate-300"><X className="w-5 h-5" /></button>
            <h2 className="font-display text-xl font-bold text-white mb-6">Submit Weekly Report</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Week Number *</label>
                  <input className="input" type="number" min={1} placeholder={String((reports.length || 0) + 1)} value={form.weekNumber} onChange={f("weekNumber")} required />
                </div>
                <div>
                  <label className="label">Hours Worked</label>
                  <input className="input" type="number" min={0} max={168} placeholder="40" value={form.hoursWorked} onChange={f("hoursWorked")} />
                </div>
                <div className="col-span-2"><label className="label">Tasks Completed *</label><textarea className="input resize-none h-20" placeholder="Describe tasks you completed this week..." value={form.tasksCompleted} onChange={f("tasksCompleted")} required /></div>
                <div className="col-span-2"><label className="label">Skills Learned (comma-separated)</label><input className="input" placeholder="React, TypeScript, Docker" value={form.skillsLearned} onChange={f("skillsLearned")} /></div>
                <div className="col-span-2"><label className="label">Problems Faced</label><textarea className="input resize-none h-16" placeholder="Any challenges or blockers..." value={form.problemsFaced} onChange={f("problemsFaced")} /></div>
                <div className="col-span-2"><label className="label">Learning Summary *</label><textarea className="input resize-none h-24" placeholder="Key learnings and takeaways from this week..." value={form.learningsSummary} onChange={f("learningsSummary")} required /></div>
                <div className="col-span-2"><label className="label">Next Week Plan</label><textarea className="input resize-none h-16" placeholder="What will you do next week?" value={form.nextWeekPlan} onChange={f("nextWeekPlan")} /></div>
                <div><label className="label">Progress %</label><input className="input" type="number" min={0} max={100} placeholder="25" value={form.progressPercentage} onChange={f("progressPercentage")} /></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submit.isPending} className="btn-primary flex-1">{submit.isPending ? "Submitting..." : "Submit Report"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
