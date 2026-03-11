import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { studentAPI, roadmapAPI } from "@/lib/api";
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { toast } from "sonner";
import { CheckCircle, Circle, ChevronRight, Map } from "lucide-react";

export default function RoadmapPage() {
  const qc = useQueryClient();
  const [selectedDomain, setSelectedDomain] = useState("");
  const [selectedRole, setSelectedRole] = useState("");

  const { data: roadmapRes, isLoading } = useQuery({ queryKey: ["roadmap"], queryFn: studentAPI.getRoadmap });
  const { data: domainsRes } = useQuery({ queryKey: ["domains"], queryFn: roadmapAPI.getDomains });
  const { data: rolesRes } = useQuery({ queryKey: ["roles", selectedDomain], queryFn: () => roadmapAPI.getRoles(selectedDomain), enabled: !!selectedDomain });

  const roadmap: any = (roadmapRes as any)?.data;
  const domains: any[] = (domainsRes as any)?.data || [];
  const roles: any[] = (rolesRes as any)?.data || [];

  const updateProgress = useMutation({
    mutationFn: studentAPI.updateRoadmapProgress,
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["roadmap"] }); toast.success("Progress updated!"); },
    onError: (e: any) => toast.error(e.message),
  });

  const startRoadmap = useMutation({
    mutationFn: (d: any) => studentAPI.updateRoadmapProgress(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["roadmap"] }); toast.success("Roadmap started!"); },
  });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  if (!roadmap) {
    return (
      <DashboardLayout>
        <div className="mb-8"><h1 className="section-title mb-1">Career Roadmap</h1><p className="text-slate-400">Choose your path and start building your future</p></div>
        <div className="card p-8 max-w-xl mx-auto text-center">
          <Map className="w-14 h-14 text-slate-700 mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-white mb-2">Start Your Journey</h2>
          <p className="text-slate-400 mb-8">Select a career domain and target role to generate your personalized 12-week roadmap.</p>
          <div className="space-y-4 text-left">
            <div>
              <label className="label">Career Domain</label>
              <select className="input" value={selectedDomain} onChange={e => setSelectedDomain(e.target.value)}>
                <option value="">Select domain...</option>
                {domains.map((d: any) => <option key={d.id} value={d.id}>{d.icon} {d.name}</option>)}
              </select>
            </div>
            {selectedDomain && (
              <div>
                <label className="label">Target Role</label>
                <select className="input" value={selectedRole} onChange={e => setSelectedRole(e.target.value)}>
                  <option value="">Select role...</option>
                  {roles.map((r: any) => <option key={r.id} value={r.id}>{r.title} ({r.level})</option>)}
                </select>
              </div>
            )}
            {selectedDomain && selectedRole && (
              <button onClick={() => startRoadmap.mutate({ domain: selectedDomain, targetRole: selectedRole })} disabled={startRoadmap.isPending} className="btn-primary w-full">
                {startRoadmap.isPending ? "Creating..." : "Generate My Roadmap →"}
              </button>
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="section-title mb-1">Career Roadmap</h1>
        <p className="text-slate-400">{roadmap.domain} → <span className="text-brand-400">{roadmap.targetRole}</span></p>
      </div>

      {/* Progress bar */}
      <div className="card p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-slate-400 text-sm">{roadmap.completedMilestones}/{roadmap.totalMilestones} milestones completed</span>
          <span className="font-mono font-bold text-brand-400">{roadmap.overallProgress}%</span>
        </div>
        <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-500 to-purple-600 rounded-full transition-all duration-700" style={{ width: `${roadmap.overallProgress}%` }} />
        </div>
      </div>

      {/* Milestones */}
      <div className="space-y-3">
        {roadmap.milestones?.map((m: any, idx: number) => (
          <div key={m._id} className={`card overflow-hidden border transition-all ${m.isCompleted ? "border-brand-500/30 bg-brand-500/5" : "border-slate-800/60"}`}>
            <div className="p-5 flex items-center gap-4">
              <button
                onClick={() => updateProgress.mutate({ milestoneId: m._id, isCompleted: !m.isCompleted })}
                disabled={updateProgress.isPending}
                className="shrink-0 transition-transform hover:scale-110"
              >
                {m.isCompleted
                  ? <CheckCircle className="w-6 h-6 text-brand-400" />
                  : <Circle className="w-6 h-6 text-slate-600 hover:text-slate-400" />
                }
              </button>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-slate-500">Week {m.week}</span>
                  {m.isCompleted && <span className="text-xs text-brand-400 font-medium">✓ Complete</span>}
                </div>
                <h3 className={`font-semibold ${m.isCompleted ? "text-slate-400 line-through" : "text-white"}`}>{m.title}</h3>
                {m.tasks && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.tasks.map((t: string) => <span key={t} className="text-xs text-slate-500 flex items-center gap-1"><ChevronRight className="w-2.5 h-2.5" />{t}</span>)}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </DashboardLayout>
  );
}
