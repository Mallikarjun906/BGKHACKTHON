import { useQuery } from "@tanstack/react-query";
import { studentAPI } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";

const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#14b8a6", "#f59e0b", "#ef4444", "#06b6d4", "#10b981"];

export default function AnalyticsPage() {
  const { user } = useAuth();
  const studentId = (user as any)?.studentId || user?._id;
  const { data: analyticsRes, isLoading } = useQuery({ queryKey: ["analytics", studentId], queryFn: () => studentAPI.getAnalytics(studentId!), enabled: !!studentId });

  if (isLoading) return <DashboardLayout><LoadingSpinner /></DashboardLayout>;

  const a: any = (analyticsRes as any)?.data;
  if (!a) return <DashboardLayout><div className="card text-center py-20 text-slate-500">No analytics data yet. Complete your profile and start your internship journey!</div></DashboardLayout>;

  const ovCards = [
    { label: "Internships", value: a.overview.totalInternships, sub: `${a.overview.completedInternships} completed` },
    { label: "Reports Filed", value: a.overview.totalReports, sub: "Weekly updates" },
    { label: "Skills Learned", value: a.overview.totalSkillsLearned, sub: "Unique skills" },
    { label: "Roadmap", value: `${a.overview.roadmapProgress}%`, sub: `${a.overview.completedMilestones}/${a.overview.totalMilestones} milestones` },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8"><h1 className="section-title mb-1">Analytics</h1><p className="text-slate-400">Your growth and progress at a glance</p></div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        {ovCards.map(({ label, value, sub }) => (
          <div key={label} className="card p-6 text-center">
            <p className="font-display text-3xl font-bold text-white mb-1">{value}</p>
            <p className="text-slate-400 text-sm font-medium">{label}</p>
            <p className="text-slate-600 text-xs mt-0.5">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Weekly progress */}
        {a.weeklyProgress?.length > 0 && (
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-white mb-5">Weekly Progress</h2>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={a.weeklyProgress}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#475569" tick={{ fontSize: 11 }} />
                <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", color: "#f1f5f9" }} />
                <Line type="monotone" dataKey="progress" stroke="#6366f1" strokeWidth={2} dot={{ fill: "#6366f1", r: 4 }} name="Progress %" />
                <Line type="monotone" dataKey="hoursWorked" stroke="#8b5cf6" strokeWidth={2} dot={{ fill: "#8b5cf6", r: 4 }} name="Hours Worked" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Skill growth */}
        {a.skillGrowth?.length > 0 && (
          <div className="card p-6">
            <h2 className="font-display text-lg font-bold text-white mb-5">Top Skills</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={a.skillGrowth} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#475569" tick={{ fontSize: 11 }} />
                <YAxis dataKey="skill" type="category" stroke="#475569" tick={{ fontSize: 11 }} width={100} />
                <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", color: "#f1f5f9" }} />
                <Bar dataKey="count" name="Mentions" radius={[0, 6, 6, 0]}>
                  {a.skillGrowth.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Skills per week */}
      {a.weeklyProgress?.length > 0 && (
        <div className="card p-6">
          <h2 className="font-display text-lg font-bold text-white mb-5">Skills Learned Per Week</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={a.weeklyProgress}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="week" stroke="#475569" tick={{ fontSize: 11 }} />
              <YAxis stroke="#475569" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", color: "#f1f5f9" }} />
              <Bar dataKey="skillsLearned" name="New Skills" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </DashboardLayout>
  );
}
