import { useQuery } from "@tanstack/react-query";
import { mentorAPI } from "@/lib/api";
import DashboardLayout from "@/components/layout/DashboardLayout";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Users, Search } from "lucide-react";
import { useState } from "react";

export default function MentorStudents() {
  const [search, setSearch] = useState("");
  const { data: res, isLoading } = useQuery({ queryKey: ["mentor-students", search], queryFn: () => mentorAPI.getStudents({ search }) });
  const students: any[] = (res as any)?.data || [];
  const statusColors: Record<string, string> = { pending: "badge-pending", approved: "badge-approved", rejected: "badge-rejected", ongoing: "badge-ongoing", completed: "badge-completed" };

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="section-title mb-1">My Students</h1><p className="text-slate-400">{students.length} students assigned</p></div>
      </div>
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input className="input pl-11" placeholder="Search by name or student ID..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      {isLoading ? <LoadingSpinner /> : students.length === 0 ? (
        <div className="card text-center py-20"><Users className="w-14 h-14 text-slate-700 mx-auto mb-4" /><p className="text-slate-500">No students found</p></div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {students.map((s: any) => (
            <div key={s._id} className="card-hover p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">{s.name[0]}</div>
                <div><p className="font-bold text-white">{s.name}</p><p className="text-xs font-mono text-brand-400">{s.studentId}</p></div>
              </div>
              <div className="space-y-1.5 text-sm">
                <p className="text-slate-400"><span className="text-slate-600">Email:</span> {s.email}</p>
                {s.department && <p className="text-slate-400"><span className="text-slate-600">Dept:</span> {s.department} · Year {s.year}</p>}
                {s.cgpa && <p className="text-slate-400"><span className="text-slate-600">CGPA:</span> {s.cgpa}</p>}
                {s.careerDomain && <p className="text-slate-400"><span className="text-slate-600">Domain:</span> {s.careerDomain}</p>}
              </div>
              {s.currentInternship && (
                <div className="mt-4 pt-4 border-t border-slate-800/60 flex items-center justify-between">
                  <p className="text-xs text-slate-500 truncate">{s.currentInternship.company}</p>
                  <span className={statusColors[s.currentInternship.status] || "badge"}>{s.currentInternship.status}</span>
                </div>
              )}
              {s.skills?.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {s.skills.slice(0, 3).map((sk: string) => <span key={sk} className="text-xs px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-400">{sk}</span>)}
                  {s.skills.length > 3 && <span className="text-xs text-slate-600">+{s.skills.length - 3}</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
