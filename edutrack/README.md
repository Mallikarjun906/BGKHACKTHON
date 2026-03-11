# EduTrack AI — Full Stack Platform

AI-powered education platform with career roadmaps, internship tracking, skill analytics, and role-based dashboards.

---

## 🚀 Quick Start (3 Steps)

### 1. Install all dependencies
```bash
npm install           # root (installs concurrently)
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start MongoDB
Make sure MongoDB is running locally on port 27017, or update `backend/.env` with your MongoDB Atlas URI.

### 3. Run everything
```bash
# From project root — starts both API and frontend simultaneously
npm run dev
```

- **Frontend** → http://localhost:5173
- **Backend API** → http://localhost:5000
- **Health Check** → http://localhost:5000/health

### (Optional) Seed demo data
```bash
npm run seed
```

---

## 🔑 Demo Login Credentials

After seeding, use these accounts:

| Role | Email | Password |
|------|-------|----------|
| Student | student@edutrack.ai | password123 |
| Student 2 | student2@edutrack.ai | password123 |
| Faculty Mentor | mentor@edutrack.ai | password123 |
| Company Mentor | company@edutrack.ai | password123 |

---

## 📁 Project Structure

```
edutrack/
├── package.json              ← Root scripts (npm run dev starts both)
│
├── backend/
│   ├── .env                  ← Configure MongoDB URI, JWT secret, email
│   ├── package.json
│   └── src/
│       ├── config/db.js
│       ├── models/           ← Student, Mentor, CompanyMentor, Internship, WeeklyReport, RoadmapProgress
│       ├── controllers/      ← authController, studentController, mentorController, companyController, reportController
│       ├── routes/           ← All API routes
│       ├── middleware/       ← JWT auth + role-based access
│       ├── utils/            ← generateStudentId, emailService, roadmapData, seedData
│       └── server.js
│
└── frontend/
    ├── .env                  ← VITE_API_URL=http://localhost:5000/api
    ├── package.json
    └── src/
        ├── lib/api.ts        ← Axios client with all API calls
        ├── context/AuthContext.tsx
        ├── pages/
        │   ├── LandingPage.tsx
        │   ├── LoginPage.tsx
        │   ├── RegisterPage.tsx
        │   ├── student/      ← Dashboard, Profile, Internship, Reports, Roadmap, Analytics
        │   ├── mentor/       ← Dashboard, Students, Reports
        │   └── company/      ← Dashboard, Interns
        └── components/
            ├── layout/       ← DashboardLayout, Sidebar
            └── shared/       ← LoadingSpinner
```

---

## 🔌 API Endpoints

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | Public | Register (student/faculty_mentor/company_mentor) |
| POST | `/api/auth/login` | Public | Login → returns token + role + user |
| GET | `/api/auth/me` | 🔒 | Get current user |
| GET | `/api/student/profile` | Student | Get profile |
| PUT | `/api/student/profile` | Student | Update profile |
| POST | `/api/student/internship-request` | Student | Submit internship |
| GET | `/api/student/internship` | Student | My internships |
| POST | `/api/student/weekly-report` | Student | Submit weekly report |
| GET | `/api/student/weekly-reports` | Student | My reports |
| GET | `/api/student/roadmap` | Student | Get/generate roadmap |
| POST | `/api/student/roadmap/progress` | Student | Update milestone |
| GET | `/api/mentor/students` | Faculty | List students |
| GET | `/api/mentor/student/:studentId` | Faculty | Student detail (by EDU-XXXX) |
| GET | `/api/mentor/internship-requests` | Faculty | Pending requests |
| PUT | `/api/mentor/approve-internship` | Faculty | Approve/reject |
| GET | `/api/mentor/weekly-reports` | Faculty | View reports |
| POST | `/api/mentor/feedback` | Faculty | Submit feedback |
| GET | `/api/company/interns` | Company | View interns |
| POST | `/api/company/verify-internship` | Company | Mark complete + email |
| GET | `/api/roadmap/domains` | Public | All career domains |
| GET | `/api/roadmap/roles/:domain` | Public | Roles for domain |
| GET | `/api/analytics/student/:studentId` | All | Student analytics |

---

## ⚙️ Environment Variables

### backend/.env
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/edutrack_ai
JWT_SECRET=your_secret_here
JWT_EXPIRES_IN=7d
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```

### frontend/.env
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🎓 Internship Workflow

```
Student submits request → pending
         ↓
Faculty Mentor approves → approved (email to student)
         ↓
First weekly report submitted → ongoing
         ↓
Company Mentor verifies → completed (email to faculty mentor)
```

## 🏷️ Student ID Format

Auto-generated on registration: `EDU-2026-0001`, `EDU-2026-0002`...

Mentors can look up students by EDU ID or MongoDB `_id`.
