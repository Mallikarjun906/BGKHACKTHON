import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mentorAPI } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { useState } from "react";
import { FileText, CheckCircle, Clock, ChevronDown, ChevronUp, MessageSquare } from "lucide-react";

export default function MentorReports() {
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});
  const { data: res, isLoading } = useQuery({ queryKey: ["mentor-reports"], queryFn: () => mentorAPI.getWeeklyReports() });
  const reports: any[] = (res as any)?.data || [];

  const submitFeedback = useMutation({
    mutationFn: (d: any) => mentorAPI.submitFeedback(d),
    onSuccess: () => { toast.success("Feedback submitted!"); qc.invalidateQueries({ queryKey: ["mentor-reports"] }); },
    onError: (e: any) => toast.error(e.message),
  });

  return (
    <DashboardLayout>
      <div className="mb-8"><h1 className="section-title mb-1">Student Reports</h1><p className="text-slate-400">{reports.length} reports total</p></div>
      {isLoading ? <LoadingSpinner /> : reports.length === 0 ? (
        <div className="card text-center py-20"><FileText className="w-14 h-14 text-slate-700 mx-auto mb-4" /><p className="text-slate-500">No reports yet</p></div>
      ) : (
        <div className="space-y-3">
          {[...reports].reverse().map((r: any) => (
            <div key={r._id} className="card overflow-hidden">
              <button className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-800/30 transition-colors" onClick={() => setExpanded(expanded === r._id ? null : r._id)}>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/20 flex items-center justify-center text-brand-400 font-mono font-bold text-sm">W{r.weekNumber}</div>
                  <div>
                    <p className="font-medium text-white">{r.student?.name} <span className="text-brand-400 font-mono text-xs">({r.student?.studentId})</span></p>
                    <p className="text-xs text-slate-500 mt-0.5">{r.internship?.company} · {r.skillsLearned?.length || 0} skills</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {r.status === "reviewed" ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Clock className="w-4 h-4 text-amber-400" />}
                  {expanded === r._id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>
              </button>
              {expanded === r._id && (
                <div className="px-5 pb-5 border-t border-slate-800/60 pt-4 space-y-4 animate-fade-in">
                  <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Tasks Completed</p><p className="text-sm text-slate-300">{r.tasksCompleted}</p></div>
                  {r.skillsLearned?.length > 0 && <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Skills Learned</p><div className="flex flex-wrap gap-2">{r.skillsLearned.map((s: string) => <span key={s} className="px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs">{s}</span>)}</div></div>}
                  <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Learning Summary</p><p className="text-sm text-slate-300">{r.learningsSummary}</p></div>
                  {r.problemsFaced && <div><p className="text-xs text-slate-500 uppercase tracking-wider mb-1">Problems Faced</p><p className="text-sm text-slate-300">{r.problemsFaced}</p></div>}
                  {r.facultyFeedback ? (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20"><p className="text-xs text-emerald-400 font-medium">Your Feedback</p><p className="text-sm text-emerald-300 mt-1">{r.facultyFeedback}</p></div>
                  ) : (
                    <div className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/40 space-y-3">
                      <p className="text-sm font-medium text-white flex items-center gap-2"><MessageSquare className="w-4 h-4" /> Add Feedback</p>
                      <textarea className="input resize-none h-16 text-sm" placeholder="Share your feedback for this week..." value={feedback[r._id] || ""} onChange={e => setFeedback(p => ({ ...p, [r._id]: e.target.value }))} />
                      <button onClick={() => submitFeedback.mutate({ reportId: r._id, feedback: feedback[r._id] })} disabled={!feedback[r._id] || submitFeedback.isPending} className="btn-primary text-sm px-4 py-2">Submit Feedback</button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
