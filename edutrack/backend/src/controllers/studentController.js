const Student = require("../models/Student");
const Internship = require("../models/Internship");
const WeeklyReport = require("../models/WeeklyReport");
const RoadmapProgress = require("../models/RoadmapProgress");
const { generateRoadmap } = require("../utils/roadmapData");

exports.getProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user._id)
      .populate("facultyMentor", "name email department designation")
      .populate("currentInternship")
      .populate("roadmapProgress");
    res.json({ success: true, data: student });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "college", "department", "year", "cgpa", "careerDomain", "targetRole", "skills", "bio", "avatar", "phone", "linkedIn", "github"];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const student = await Student.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).populate("facultyMentor", "name email");
    res.json({ success: true, data: student, message: "Profile updated." });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.submitInternshipRequest = async (req, res) => {
  try {
    const { company, role, domain, description, location, mode, stipend, duration, startDate, endDate, offerLetterUrl, facultyMentorId } = req.body;
    if (!company || !role) return res.status(400).json({ success: false, message: "Company and role required." });

    const existing = await Internship.findOne({ student: req.user._id, status: { $in: ["pending", "approved", "ongoing"] } });
    if (existing) return res.status(409).json({ success: false, message: "You already have an active internship request." });

    const internship = await Internship.create({
      student: req.user._id, facultyMentor: facultyMentorId || req.user.facultyMentor,
      company, role, domain, description, location, mode, stipend, duration, startDate, endDate, offerLetterUrl,
    });
    await Student.findByIdAndUpdate(req.user._id, { currentInternship: internship._id });
    await internship.populate([{ path: "student", select: "name email studentId" }, { path: "facultyMentor", select: "name email" }]);
    res.status(201).json({ success: true, data: internship, message: "Internship request submitted." });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getMyInternship = async (req, res) => {
  try {
    const data = await Internship.find({ student: req.user._id })
      .populate("facultyMentor", "name email department designation")
      .populate("companyMentor", "name email company designation")
      .sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.submitWeeklyReport = async (req, res) => {
  try {
    const { internshipId, weekNumber, tasksCompleted, skillsLearned, problemsFaced, learningsSummary, nextWeekPlan, hoursWorked, progressPercentage } = req.body;
    if (!internshipId || !weekNumber || !tasksCompleted || !learningsSummary)
      return res.status(400).json({ success: false, message: "internshipId, weekNumber, tasksCompleted, learningsSummary required." });

    const internship = await Internship.findOne({ _id: internshipId, student: req.user._id, status: { $in: ["approved", "ongoing"] } });
    if (!internship) return res.status(404).json({ success: false, message: "Active internship not found." });

    const report = await WeeklyReport.create({
      student: req.user._id, internship: internshipId,
      facultyMentor: internship.facultyMentor, companyMentor: internship.companyMentor,
      weekNumber, tasksCompleted, skillsLearned: skillsLearned || [], problemsFaced, learningsSummary, nextWeekPlan, hoursWorked, progressPercentage,
    });
    if (internship.status === "approved") await Internship.findByIdAndUpdate(internshipId, { status: "ongoing" });
    res.status(201).json({ success: true, data: report, message: "Report submitted." });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: "Report for this week already submitted." });
    res.status(500).json({ success: false, message: "Server error." });
  }
};

exports.getMyReports = async (req, res) => {
  try {
    const data = await WeeklyReport.find({ student: req.user._id }).populate("internship", "company role status").sort({ weekNumber: 1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getRoadmap = async (req, res) => {
  try {
    let progress = await RoadmapProgress.findOne({ student: req.user._id });
    if (!progress) {
      const student = await Student.findById(req.user._id);
      if (student.careerDomain && student.targetRole) {
        const template = generateRoadmap(student.careerDomain, student.targetRole);
        if (template) {
          progress = await RoadmapProgress.create({ student: req.user._id, domain: student.careerDomain, targetRole: student.targetRole, milestones: template.milestones });
          await Student.findByIdAndUpdate(req.user._id, { roadmapProgress: progress._id });
        }
      }
    }
    res.json({ success: true, data: progress });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.updateRoadmapProgress = async (req, res) => {
  try {
    const { milestoneId, isCompleted, notes, skillsGained, domain, targetRole } = req.body;
    let progress = await RoadmapProgress.findOne({ student: req.user._id });
    if (!progress) {
      const student = await Student.findById(req.user._id);
      const d = domain || student.careerDomain;
      const r = targetRole || student.targetRole;
      if (!d || !r) return res.status(400).json({ success: false, message: "Set career domain and target role first." });
      const template = generateRoadmap(d, r);
      progress = await RoadmapProgress.create({ student: req.user._id, domain: d, targetRole: template.role, milestones: template.milestones });
      await Student.findByIdAndUpdate(req.user._id, { roadmapProgress: progress._id, careerDomain: d, targetRole: r });
    }
    if (milestoneId) {
      const m = progress.milestones.id(milestoneId);
      if (!m) return res.status(404).json({ success: false, message: "Milestone not found." });
      if (isCompleted !== undefined) m.isCompleted = isCompleted;
      if (isCompleted) m.completedAt = new Date();
      if (notes !== undefined) m.notes = notes;
      if (skillsGained) m.skillsGained = skillsGained;
    }
    await progress.save();
    res.json({ success: true, data: progress });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getAnalytics = async (req, res) => {
  try {
    const { studentId } = req.params;
    let student;
    if (studentId.startsWith("EDU-")) student = await Student.findOne({ studentId });
    else student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    if (req.userRole === "student" && student._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: "Access denied." });

    const [internships, reports, roadmap] = await Promise.all([
      Internship.find({ student: student._id }),
      WeeklyReport.find({ student: student._id }).sort({ weekNumber: 1 }),
      RoadmapProgress.findOne({ student: student._id }),
    ]);

    const allSkills = {};
    reports.forEach(r => r.skillsLearned.forEach(s => { allSkills[s] = (allSkills[s] || 0) + 1; }));
    const skillGrowth = Object.entries(allSkills).map(([skill, count]) => ({ skill, count })).sort((a, b) => b.count - a.count).slice(0, 10);

    res.json({
      success: true,
      data: {
        student: { name: student.name, studentId: student.studentId, email: student.email },
        overview: {
          totalInternships: internships.length,
          completedInternships: internships.filter(i => i.status === "completed").length,
          totalReports: reports.length,
          totalSkillsLearned: Object.keys(allSkills).length,
          roadmapProgress: roadmap?.overallProgress || 0,
          completedMilestones: roadmap?.completedMilestones || 0,
          totalMilestones: roadmap?.totalMilestones || 0,
        },
        weeklyProgress: reports.map(r => ({ week: `Week ${r.weekNumber}`, skillsLearned: r.skillsLearned.length, hoursWorked: r.hoursWorked || 0, progress: r.progressPercentage || 0 })),
        skillGrowth,
        internshipHistory: internships.map(i => ({ company: i.company, role: i.role, status: i.status, startDate: i.startDate, endDate: i.endDate })),
      }
    });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: "Server error." }); }
};
