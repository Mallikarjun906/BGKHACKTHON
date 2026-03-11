import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { LayoutDashboard, User, Briefcase, FileText, Map, BarChart3, Users, CheckCircle, LogOut, GraduationCap } from "lucide-react";

const studentNav = [
  { to: "/student/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/student/profile", icon: User, label: "Profile" },
  { to: "/student/internship", icon: Briefcase, label: "Internship" },
  { to: "/student/reports", icon: FileText, label: "Weekly Reports" },
  { to: "/student/roadmap", icon: Map, label: "Career Roadmap" },
  { to: "/student/analytics", icon: BarChart3, label: "Analytics" },
];
const mentorNav = [
  { to: "/mentor/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/mentor/students", icon: Users, label: "Students" },
  { to: "/mentor/reports", icon: FileText, label: "Reports" },
];
const companyNav = [
  { to: "/company/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/company/interns", icon: Users, label: "Interns" },
];

export default function Sidebar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const nav = role === "student" ? studentNav : role === "faculty_mentor" ? mentorNav : companyNav;
  const roleLabel = role === "student" ? "Student" : role === "faculty_mentor" ? "Faculty Mentor" : "Company Mentor";

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950/95 border-r border-slate-800/60 flex flex-col z-40 backdrop-blur-xl">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-display font-bold text-white text-base leading-tight">EduTrack AI</p>
            <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest">{roleLabel}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {nav.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group",
            isActive ? "bg-brand-500/15 text-brand-400 border border-brand-500/20" : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
          )}>
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className="p-4 border-t border-slate-800/60">
        <div className="flex items-center gap-3 px-3 py-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            {user?.studentId && <p className="text-xs text-brand-400 font-mono">{user.studentId}</p>}
          </div>
        </div>
        <button onClick={() => { logout(); navigate("/"); }} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </aside>
  );
}
