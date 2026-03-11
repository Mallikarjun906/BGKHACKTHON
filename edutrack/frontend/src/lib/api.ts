import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("edutrack_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("edutrack_token");
      localStorage.removeItem("edutrack_user");
      localStorage.removeItem("edutrack_role");
      window.location.href = "/login";
    }
    return Promise.reject(err.response?.data || err);
  }
);

export const authAPI = {
  register: (d: any) => api.post("/auth/register", d),
  login: (d: any) => api.post("/auth/login", d),
  getMe: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout"),
};

export const studentAPI = {
  getProfile: () => api.get("/student/profile"),
  updateProfile: (d: any) => api.put("/student/profile", d),
  submitInternshipRequest: (d: any) => api.post("/student/internship-request", d),
  getMyInternship: () => api.get("/student/internship"),
  submitWeeklyReport: (d: any) => api.post("/student/weekly-report", d),
  getMyReports: () => api.get("/student/weekly-reports"),
  getRoadmap: () => api.get("/student/roadmap"),
  updateRoadmapProgress: (d: any) => api.post("/student/roadmap/progress", d),
  getAnalytics: (id: string) => api.get(`/analytics/student/${id}`),
};

export const mentorAPI = {
  getProfile: () => api.get("/mentor/profile"),
  updateProfile: (d: any) => api.put("/mentor/profile", d),
  getStudents: (p?: any) => api.get("/mentor/students", { params: p }),
  getStudentById: (id: string) => api.get(`/mentor/student/${id}`),
  assignStudent: (studentId: string) => api.post("/mentor/assign-student", { studentId }),
  getInternshipRequests: (status = "pending") => api.get("/mentor/internship-requests", { params: { status } }),
  approveInternship: (d: any) => api.put("/mentor/approve-internship", d),
  getWeeklyReports: (p?: any) => api.get("/mentor/weekly-reports", { params: p }),
  submitFeedback: (d: any) => api.post("/mentor/feedback", d),
};

export const companyAPI = {
  getProfile: () => api.get("/company/profile"),
  updateProfile: (d: any) => api.put("/company/profile", d),
  getInterns: (p?: any) => api.get("/company/interns", { params: p }),
  getInternById: (id: string) => api.get(`/company/intern/${id}`),
  verifyInternship: (d: any) => api.post("/company/verify-internship", d),
  getWeeklyReports: (p?: any) => api.get("/company/reports", { params: p }),
  submitFeedback: (d: any) => api.post("/company/feedback", d),
};

export const reportAPI = {
  submit: (d: any) => api.post("/report/submit", d),
  getByStudent: (id: string) => api.get(`/report/student/${id}`),
};

export const roadmapAPI = {
  getDomains: () => api.get("/roadmap/domains"),
  getRoles: (domain: string) => api.get(`/roadmap/roles/${domain}`),
  getPlan: (role: string, domain: string) => api.get(`/roadmap/plan/${role}`, { params: { domain } }),
};

export default api;
