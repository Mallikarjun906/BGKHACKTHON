const CompanyMentor = require("../models/CompanyMentor");
const Student = require("../models/Student");
const Internship = require("../models/Internship");
const WeeklyReport = require("../models/WeeklyReport");
const Mentor = require("../models/Mentor");
const { sendInternshipCompletionEmail } = require("../utils/emailService");

exports.getProfile = async (req, res) => {
  try {
    const mentor = await CompanyMentor.findById(req.user._id).populate("assignedInterns", "name email studentId");
    res.json({ success: true, data: mentor });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "designation", "department", "industry", "companyWebsite", "bio", "avatar", "phone"];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const mentor = await CompanyMentor.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, data: mentor });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getInterns = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = { companyMentor: req.user._id };
    if (status) filter.status = status;
    const data = await Internship.find(filter)
      .populate("student", "name email studentId college department year skills")
      .populate("facultyMentor", "name email department")
      .sort({ createdAt: -1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getInternById = async (req, res) => {
  try {
    const { studentId } = req.params;
    const student = studentId.startsWith("EDU-") ? await Student.findOne({ studentId }) : await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    const internship = await Internship.findOne({ student: student._id, companyMentor: req.user._id })
      .populate("student", "name email studentId college department")
      .populate("facultyMentor", "name email department");
    if (!internship) return res.status(404).json({ success: false, message: "Intern not assigned to you." });
    const reports = await WeeklyReport.find({ student: student._id, internship: internship._id }).sort({ weekNumber: 1 });
    res.json({ success: true, data: { internship, reports } });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.verifyInternship = async (req, res) => {
  try {
    const { internshipId, feedback, rating, certificateUrl } = req.body;
    if (!internshipId) return res.status(400).json({ success: false, message: "internshipId required." });

    const internship = await Internship.findOne({ _id: internshipId, companyMentor: req.user._id, status: { $in: ["approved", "ongoing"] } })
      .populate("student", "name email studentId facultyMentor");
    if (!internship) return res.status(404).json({ success: false, message: "Internship not found." });

    internship.status = "completed"; internship.isVerifiedByCompany = true;
    internship.verifiedByCompanyAt = new Date(); internship.completedAt = new Date();
    internship.completionFeedback = feedback; internship.rating = rating;
    if (certificateUrl) internship.certificateUrl = certificateUrl;
    await internship.save();

    if (!internship.completionEmailSent) {
      const facultyMentor = await Mentor.findById(internship.student.facultyMentor || internship.facultyMentor);
      if (facultyMentor) {
        await sendInternshipCompletionEmail({ mentorEmail: facultyMentor.email, mentorName: facultyMentor.name, studentName: internship.student.name, studentId: internship.student.studentId, company: internship.company, role: internship.role });
        await Internship.findByIdAndUpdate(internshipId, { completionEmailSent: true });
      }
    }
    res.json({ success: true, data: internship, message: "Internship verified. Email sent to faculty mentor." });
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getWeeklyReports = async (req, res) => {
  try {
    const { studentId, internshipId } = req.query;
    const filter = { companyMentor: req.user._id };
    if (internshipId) filter.internship = internshipId;
    if (studentId) {
      const s = studentId.startsWith("EDU-") ? await Student.findOne({ studentId }) : await Student.findById(studentId);
      if (s) filter.student = s._id;
    }
    const data = await WeeklyReport.find(filter).populate("student", "name email studentId").populate("internship", "company role status").sort({ weekNumber: 1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.submitFeedback = async (req, res) => {
  try {
    const { reportId, feedback, rating } = req.body;
    const report = await WeeklyReport.findOneAndUpdate({ _id: reportId, companyMentor: req.user._id }, { companyFeedback: feedback, rating, status: "reviewed" }, { new: true });
    if (!report) return res.status(404).json({ success: false, message: "Report not found." });
    res.json({ success: true, data: report });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.assignIntern = async (req, res) => {
  try {
    const { internshipId } = req.body;
    const internship = await Internship.findByIdAndUpdate(internshipId, { companyMentor: req.user._id }, { new: true }).populate("student", "name email studentId");
    if (!internship) return res.status(404).json({ success: false, message: "Internship not found." });
    await CompanyMentor.findByIdAndUpdate(req.user._id, { $addToSet: { assignedInterns: internship.student._id, internships: internship._id } });
    res.json({ success: true, data: internship });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};
