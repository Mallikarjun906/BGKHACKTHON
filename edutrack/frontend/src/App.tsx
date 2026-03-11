import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import LandingPage from "@/pages/LandingPage";
import LoginPage from "@/pages/LoginPage";
import RegisterPage from "@/pages/RegisterPage";
import StudentDashboard from "@/pages/student/StudentDashboard";
import MentorDashboard from "@/pages/mentor/MentorDashboard";
import CompanyDashboard from "@/pages/company/CompanyDashboard";
import StudentProfile from "@/pages/student/StudentProfile";
import InternshipPage from "@/pages/student/InternshipPage";
import WeeklyReportPage from "@/pages/student/WeeklyReportPage";
import RoadmapPage from "@/pages/student/RoadmapPage";
import AnalyticsPage from "@/pages/student/AnalyticsPage";
import MentorStudents from "@/pages/mentor/MentorStudents";
import MentorReports from "@/pages/mentor/MentorReports";
import CompanyInterns from "@/pages/company/CompanyInterns";
import LoadingSpinner from "@/components/shared/LoadingSpinner";

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) => {
  const { user, role, isLoading } = useAuth();
  if (isLoading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role!)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  const { user, role } = useAuth();
  return (
    <Routes>
      <Route path="/" element={user ? <Navigate to={`/${role?.split("_")[0]}/dashboard`} replace /> : <LandingPage />} />
      <Route path="/login" element={!user ? <LoginPage /> : <Navigate to={`/${role?.split("_")[0]}/dashboard`} replace />} />
      <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to={`/${role?.split("_")[0]}/dashboard`} replace />} />

      {/* Student Routes */}
      <Route path="/student/dashboard" element={<ProtectedRoute allowedRoles={["student"]}><StudentDashboard /></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute allowedRoles={["student"]}><StudentProfile /></ProtectedRoute>} />
      <Route path="/student/internship" element={<ProtectedRoute allowedRoles={["student"]}><InternshipPage /></ProtectedRoute>} />
      <Route path="/student/reports" element={<ProtectedRoute allowedRoles={["student"]}><WeeklyReportPage /></ProtectedRoute>} />
      <Route path="/student/roadmap" element={<ProtectedRoute allowedRoles={["student"]}><RoadmapPage /></ProtectedRoute>} />
      <Route path="/student/analytics" element={<ProtectedRoute allowedRoles={["student"]}><AnalyticsPage /></ProtectedRoute>} />

      {/* Mentor Routes */}
      <Route path="/faculty_mentor/dashboard" element={<ProtectedRoute allowedRoles={["faculty_mentor"]}><MentorDashboard /></ProtectedRoute>} />
      <Route path="/mentor/dashboard" element={<ProtectedRoute allowedRoles={["faculty_mentor"]}><MentorDashboard /></ProtectedRoute>} />
      <Route path="/mentor/students" element={<ProtectedRoute allowedRoles={["faculty_mentor"]}><MentorStudents /></ProtectedRoute>} />
      <Route path="/mentor/reports" element={<ProtectedRoute allowedRoles={["faculty_mentor"]}><MentorReports /></ProtectedRoute>} />

      {/* Company Routes */}
      <Route path="/company_mentor/dashboard" element={<ProtectedRoute allowedRoles={["company_mentor"]}><CompanyDashboard /></ProtectedRoute>} />
      <Route path="/company/dashboard" element={<ProtectedRoute allowedRoles={["company_mentor"]}><CompanyDashboard /></ProtectedRoute>} />
      <Route path="/company/interns" element={<ProtectedRoute allowedRoles={["company_mentor"]}><CompanyInterns /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default function App() {
  return <AuthProvider><AppRoutes /></AuthProvider>;
}
