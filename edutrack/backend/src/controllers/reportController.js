const WeeklyReport = require("../models/WeeklyReport");
const Student = require("../models/Student");
const Internship = require("../models/Internship");

exports.submitReport = async (req, res) => {
  try {
    const { internshipId, weekNumber, tasksCompleted, skillsLearned, problemsFaced, learningsSummary, nextWeekPlan, hoursWorked, progressPercentage } = req.body;
    if (!internshipId || !weekNumber || !tasksCompleted || !learningsSummary)
      return res.status(400).json({ success: false, message: "Required fields missing." });

    const internship = await Internship.findOne({ _id: internshipId, student: req.user._id, status: { $in: ["approved", "ongoing"] } });
    if (!internship) return res.status(404).json({ success: false, message: "Active internship not found." });

    const report = await WeeklyReport.create({
      student: req.user._id, internship: internshipId, facultyMentor: internship.facultyMentor, companyMentor: internship.companyMentor,
      weekNumber, tasksCompleted, skillsLearned: Array.isArray(skillsLearned) ? skillsLearned : [], problemsFaced, learningsSummary, nextWeekPlan, hoursWorked, progressPercentage,
    });
    if (internship.status === "approved") await Internship.findByIdAndUpdate(internshipId, { status: "ongoing" });
    await report.populate([{ path: "student", select: "name studentId" }, { path: "internship", select: "company role" }]);
    res.status(201).json({ success: true, data: report, message: "Report submitted." });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: "Week report already submitted." });
    res.status(500).json({ success: false, message: "Server error." });
  }
};

exports.getByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    let id;
    if (studentId.startsWith("EDU-")) { const s = await Student.findOne({ studentId }); if (!s) return res.status(404).json({ success: false, message: "Student not found." }); id = s._id; }
    else id = studentId;
    if (req.userRole === "student" && id.toString() !== req.user._id.toString()) return res.status(403).json({ success: false, message: "Access denied." });
    const data = await WeeklyReport.find({ student: id }).populate("internship", "company role status").sort({ weekNumber: 1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getById = async (req, res) => {
  try {
    const report = await WeeklyReport.findById(req.params.reportId)
      .populate("student", "name email studentId").populate("internship", "company role status")
      .populate("facultyMentor", "name email").populate("companyMentor", "name email company");
    if (!report) return res.status(404).json({ success: false, message: "Report not found." });
    res.json({ success: true, data: report });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};
