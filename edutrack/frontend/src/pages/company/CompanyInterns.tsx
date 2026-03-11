import { useQuery } from "@tanstack/react-query";
import { companyAPI } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Users, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";

export default function CompanyInterns() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data: res, isLoading } = useQuery({ queryKey: ["company-interns-all"], queryFn: () => companyAPI.getInterns() });
  const interns: any[] = (res as any)?.data || [];
  const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

  return (
    <DashboardLayout>
      <div className="mb-8"><h1 className="section-title mb-1">All Interns</h1><p className="text-slate-400">{interns.length} interns total</p></div>
      {isLoading ? <LoadingSpinner /> : interns.length === 0 ? (
        <div className="card text-center py-20"><Users className="w-14 h-14 text-slate-700 mx-auto mb-4" /><p className="text-slate-500">No interns assigned</p></div>
      ) : (
        <div className="space-y-4">
          {interns.map((i: any) => (
            <div key={i._id} className="card overflow-hidden">
              <button className="w-full flex items-start gap-4 p-6 text-left hover:bg-slate-800/30 transition-colors" onClick={() => setExpanded(expanded === i._id ? null : i._id)}>
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">{i.student?.name?.[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-white">{i.student?.name}</p>
                    <span className="text-xs font-mono text-brand-400">{i.student?.studentId}</span>
                  </div>
                  <p className="text-slate-300 text-sm">{i.role}</p>
                  <p className="text-slate-500 text-xs">{i.student?.college}</p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className={statusColors[i.status] || "badge"}>{i.status}</span>
                  {expanded === i._id ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                </div>
              </button>
              {expanded === i._id && (
                <div className="px-6 pb-6 border-t border-slate-800/60 pt-4 space-y-3 animate-fade-in">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div><span className="text-slate-500">Email:</span> <span className="text-slate-300">{i.student?.email}</span></div>
                    <div><span className="text-slate-500">Year:</span> <span className="text-slate-300">{i.student?.year}</span></div>
                    <div><span className="text-slate-500">Mode:</span> <span className="text-slate-300 capitalize">{i.mode}</span></div>
                    <div><span className="text-slate-500">Stipend:</span> <span className="text-slate-300">₹{i.stipend?.toLocaleString() || 0}/mo</span></div>
                    {i.facultyMentor && <div className="col-span-2"><span className="text-slate-500">Faculty Mentor:</span> <span className="text-slate-300">{i.facultyMentor.name} ({i.facultyMentor.email})</span></div>}
                  </div>
                  {i.completionFeedback && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <p className="text-xs text-emerald-400 font-medium mb-1">Completion Feedback</p>
                      <p className="text-sm text-emerald-300">{i.completionFeedback}</p>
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
