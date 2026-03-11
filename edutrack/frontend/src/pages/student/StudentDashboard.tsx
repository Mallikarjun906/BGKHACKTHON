import { useQuery } from "@tanstack/react-query";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Briefcase, FileText, Map, BarChart3, TrendingUp, Clock, CheckCircle, AlertCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { fmt } from "@/lib/utils";

export default function StudentDashboard() {
  const { user } = useAuth();
  const { data: profileRes, isLoading: pLoading } = useQuery({ queryKey: ["student-profile"], queryFn: studentAPI.getProfile });
  const { data: internRes } = useQuery({ queryKey: ["my-internship"], queryFn: studentAPI.getMyInternship });
  const { data: reportsRes } = useQuery({ queryKey: ["my-reports"], queryFn: studentAPI.getMyReports });
  const { data: roadmapRes } = useQuery({ queryKey: ["roadmap"], queryFn: studentAPI.getRoadmap });

  if (pLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const profile: any = (profileRes as any)?.data;
  const internships: any[] = (internRes as any)?.data || [];
  const reports: any[] = (reportsRes as any)?.data || [];
  const roadmap: any = (roadmapRes as any)?.data;
  const activeInternship = internships.find(i => ["approved", "ongoing"].includes(i.status));

  const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

  const cards = [
    { label: "Active Internship", value: activeInternship?.company || "None", sub: activeInternship?.role || "Submit a request", icon: Briefcase, color: "from-brand-500 to-purple-600", href: "/student/internship" },
    { label: "Weekly Reports", value: reports.length, sub: `${reports.filter(r => r.status === "reviewed").length} reviewed`, icon: FileText, color: "from-emerald-500 to-teal-600", href: "/student/reports" },
    { label: "Roadmap Progress", value: `${roadmap?.overallProgress || 0}%`, sub: `${roadmap?.completedMilestones || 0}/${roadmap?.totalMilestones || 12} milestones`, icon: Map, color: "from-amber-500 to-orange-600", href: "/student/roadmap" },
    { label: "Skills Learned", value: [...new Set(reports.flatMap((r: any) => r.skillsLearned || []))].length, sub: "Across all reports", icon: TrendingUp, color: "from-pink-500 to-rose-600", href: "/student/analytics" },
  ];

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-1">
          Good to see you, <span className="text-brand-400">{user?.name?.split(" ")[0]}</span> 👋
        </h1>
        {(user as any)?.studentId && <p className="text-slate-500 font-mono text-sm">{(user as any).studentId}</p>}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {cards.map(({ label, value, sub, icon: Icon, color, href }) => (
          <Link to={href} key={label} className="card-hover p-6 group animate-slide-up">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-105 transition-transform`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            <p className="text-slate-400 text-sm mb-1">{label}</p>
            <p className="font-display text-2xl font-bold text-white truncate">{value}</p>
            <p className="text-slate-600 text-xs mt-1 truncate">{sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Internship status */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-white">Internship Status</h2>
            <Link to="/student/internship" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {internships.length === 0 ? (
            <div className="text-center py-8">
              <Briefcase className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm mb-4">No internship requests yet</p>
              <Link to="/student/internship" className="btn-primary text-sm px-4 py-2">Submit Request</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {internships.slice(0, 3).map((i: any) => (
                <div key={i._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
                  <div>
                    <p className="text-sm font-medium text-white">{i.company}</p>
                    <p className="text-xs text-slate-500">{i.role}</p>
                  </div>
                  <span className={statusColors[i.status] || "badge"}>{i.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent reports */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-lg font-bold text-white">Recent Reports</h2>
            <Link to="/student/reports" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></Link>
          </div>
          {reports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="w-10 h-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-500 text-sm mb-4">No reports submitted yet</p>
              <Link to="/student/reports" className="btn-primary text-sm px-4 py-2">Submit Report</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {reports.slice(-4).reverse().map((r: any) => (
                <div key={r._id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/50 border border-slate-700/40">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand-500/15 border border-brand-500/20 flex items-center justify-center text-brand-400 text-xs font-bold font-mono">W{r.weekNumber}</div>
                    <div>
                      <p className="text-sm font-medium text-white truncate max-w-[160px]">{r.tasksCompleted}</p>
                      <p className="text-xs text-slate-500">{r.skillsLearned?.length || 0} skills</p>
                    </div>
                  </div>
                  {r.status === "reviewed" ? <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" /> : <Clock className="w-4 h-4 text-amber-400 shrink-0" />}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Roadmap preview */}
        {roadmap && (
          <div className="card p-6 lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-display text-lg font-bold text-white">Career Roadmap</h2>
                <p className="text-sm text-slate-500">{roadmap.domain} → {roadmap.targetRole}</p>
              </div>
              <Link to="/student/roadmap" className="text-brand-400 text-sm hover:text-brand-300 flex items-center gap-1">Full view <ArrowRight className="w-3 h-3" /></Link>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-brand-500 to-purple-600 rounded-full transition-all duration-500" style={{ width: `${roadmap.overallProgress}%` }} />
              </div>
              <span className="text-brand-400 font-mono text-sm font-bold">{roadmap.overallProgress}%</span>
            </div>
            <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
              {roadmap.milestones?.slice(0, 12).map((m: any) => (
                <div key={m._id} title={m.title} className={`h-8 rounded-lg flex items-center justify-center text-xs font-mono transition-all ${m.isCompleted ? "bg-brand-500/20 border border-brand-500/30 text-brand-400" : "bg-slate-800/60 border border-slate-700/40 text-slate-600"}`}>
                  W{m.week}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
