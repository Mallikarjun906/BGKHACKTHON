require("dotenv").config();
const mongoose = require("mongoose");
const Student = require("./models/Student");
const Mentor = require("./models/Mentor");
const CompanyMentor = require("./models/CompanyMentor");
const Internship = require("./models/Internship");
const WeeklyReport = require("./models/WeeklyReport");

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([Student.deleteMany({}), Mentor.deleteMany({}), CompanyMentor.deleteMany({}), Internship.deleteMany({}), WeeklyReport.deleteMany({})]);
  console.log("🗑️  Cleared data");

  const mentor = await Mentor.create({ name: "Dr. Priya Sharma", email: "mentor@edutrack.ai", password: "password123", department: "Computer Science", designation: "Associate Professor", college: "IIT Mumbai" });
  const companyMentor = await CompanyMentor.create({ name: "Arjun Mehta", email: "company@edutrack.ai", password: "password123", company: "TechCorp Solutions", designation: "Senior Engineer", industry: "Software" });
  const student = await Student.create({ name: "Rahul Verma", email: "student@edutrack.ai", password: "password123", college: "IIT Mumbai", department: "CS", year: 3, cgpa: 8.5, careerDomain: "software-engineering", targetRole: "fullstack-developer", skills: ["JavaScript", "React", "Node.js"], facultyMentor: mentor._id });
  const student2 = await Student.create({ name: "Anjali Singh", email: "student2@edutrack.ai", password: "password123", college: "IIT Mumbai", department: "CS", year: 2, cgpa: 9.1, careerDomain: "data-science", targetRole: "ml-engineer", skills: ["Python", "ML"], facultyMentor: mentor._id });
  await Mentor.findByIdAndUpdate(mentor._id, { assignedStudents: [student._id, student2._id] });

  const internship = await Internship.create({ student: student._id, facultyMentor: mentor._id, companyMentor: companyMentor._id, company: "TechCorp Solutions", role: "Full Stack Developer Intern", domain: "software-engineering", location: "Bengaluru", mode: "hybrid", stipend: 15000, duration: 12, startDate: new Date("2026-04-01"), endDate: new Date("2026-06-30"), status: "approved", approvedAt: new Date() });
  await Student.findByIdAndUpdate(student._id, { currentInternship: internship._id });
  await CompanyMentor.findByIdAndUpdate(companyMentor._id, { $addToSet: { assignedInterns: student._id, internships: internship._id } });

  await WeeklyReport.create({ student: student._id, internship: internship._id, facultyMentor: mentor._id, companyMentor: companyMentor._id, weekNumber: 1, tasksCompleted: "Set up project, completed onboarding, reviewed codebase", skillsLearned: ["Docker", "CI/CD pipelines"], problemsFaced: "Understanding legacy code structure", learningsSummary: "Learned how to set up a production-grade dev environment and understand team workflows.", hoursWorked: 40, progressPercentage: 10, status: "reviewed", facultyFeedback: "Good start! Keep up the documentation." });
  await WeeklyReport.create({ student: student._id, internship: internship._id, facultyMentor: mentor._id, companyMentor: companyMentor._id, weekNumber: 2, tasksCompleted: "Built 3 React components, fixed 5 bugs, wrote unit tests", skillsLearned: ["React Testing Library", "Jest"], problemsFaced: "State management complexity in nested components", learningsSummary: "Gained hands-on experience with component architecture and testing strategies.", hoursWorked: 42, progressPercentage: 22, status: "submitted" });

  console.log("\n✅ Seed complete!\n─────────────────────────────────────");
  console.log("  Student :", student.email, `ID: ${student.studentId}`, "| pass: password123");
  console.log("  Student2:", student2.email, `ID: ${student2.studentId}`, "| pass: password123");
  console.log("  Mentor  :", mentor.email, "| pass: password123");
  console.log("  Company :", companyMentor.email, "| pass: password123");
  console.log("─────────────────────────────────────\n");
  await mongoose.disconnect();
}

seed().catch(e => { console.error(e); process.exit(1); });
