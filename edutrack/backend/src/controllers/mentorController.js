const Mentor = require("../models/Mentor");
const Student = require("../models/Student");
const Internship = require("../models/Internship");
const WeeklyReport = require("../models/WeeklyReport");
const { sendApprovalEmail } = require("../utils/emailService");

exports.getProfile = async (req, res) => {
  try {
    const mentor = await Mentor.findById(req.user._id).populate("assignedStudents", "name email studentId careerDomain");
    res.json({ success: true, data: mentor });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const allowed = ["name", "department", "designation", "college", "specialization", "bio", "avatar", "phone"];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const mentor = await Mentor.findByIdAndUpdate(req.user._id, updates, { new: true });
    res.json({ success: true, data: mentor });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getStudents = async (req, res) => {
  try {
    const { search, domain, page = 1, limit = 20 } = req.query;
    const filter = { facultyMentor: req.user._id };
    if (search) filter.$or = [{ name: { $regex: search, $options: "i" } }, { studentId: { $regex: search, $options: "i" } }];
    if (domain) filter.careerDomain = domain;
    const [data, total] = await Promise.all([
      Student.find(filter).populate("currentInternship", "company role status").skip((page - 1) * limit).limit(Number(limit)).sort({ createdAt: -1 }),
      Student.countDocuments(filter),
    ]);
    res.json({ success: true, data, pagination: { total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getStudentById = async (req, res) => {
  try {
    const { studentId } = req.params;
    const q = studentId.startsWith("EDU-") ? { studentId, facultyMentor: req.user._id } : { _id: studentId, facultyMentor: req.user._id };
    const student = await Student.findOne(q).populate("currentInternship").populate("roadmapProgress");
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    const [internships, reports] = await Promise.all([
      Internship.find({ student: student._id }).sort({ createdAt: -1 }),
      WeeklyReport.find({ student: student._id }).sort({ weekNumber: 1 }),
    ]);
    res.json({ success: true, data: { student, internships, reports } });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getInternshipRequests = async (req, res) => {
  try {
    const { status = "pending" } = req.query;
    const filter = { facultyMentor: req.user._id };
    if (status !== "all") filter.status = status;
    const data = await Internship.find(filter).populate("student", "name email studentId college department year").populate("companyMentor", "name email company").sort({ submittedAt: -1 });
    res.json({ success: true, data });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.approveInternship = async (req, res) => {
  try {
    const { internshipId, action, notes, rejectionReason } = req.body;
    if (!internshipId || !["approve", "reject"].includes(action))
      return res.status(400).json({ success: false, message: "internshipId and action (approve|reject) required." });

    const internship = await Internship.findOne({ _id: internshipId, facultyMentor: req.user._id, status: "pending" }).populate("student", "name email studentId");
    if (!internship) return res.status(404).json({ success: false, message: "Pending internship not found." });

    if (action === "approve") {
      internship.status = "approved"; internship.approvedAt = new Date(); internship.facultyNotes = notes;
      await internship.save();
      sendApprovalEmail({ studentEmail: internship.student.email, studentName: internship.student.name, company: internship.company, role: internship.role, mentorName: req.user.name }).catch(console.error);
      return res.json({ success: true, data: internship, message: "Internship approved." });
    } else {
      internship.status = "rejected"; internship.rejectionReason = rejectionReason || notes; internship.facultyNotes = notes;
      await internship.save();
      await Student.findByIdAndUpdate(internship.student._id, { currentInternship: null });
      return res.json({ success: true, data: internship, message: "Internship rejected." });
    }
  } catch (e) { console.error(e); res.status(500).json({ success: false, message: "Server error." }); }
};

exports.getWeeklyReports = async (req, res) => {
  try {
    const { studentId, internshipId } = req.query;
    const filter = { facultyMentor: req.user._id };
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
    const report = await WeeklyReport.findOneAndUpdate({ _id: reportId, facultyMentor: req.user._id }, { facultyFeedback: feedback, rating, status: "reviewed" }, { new: true });
    if (!report) return res.status(404).json({ success: false, message: "Report not found." });
    res.json({ success: true, data: report });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};

exports.assignStudent = async (req, res) => {
  try {
    const { studentId } = req.body;
    const student = studentId.startsWith?.("EDU-") ? await Student.findOne({ studentId }) : await Student.findById(studentId);
    if (!student) return res.status(404).json({ success: false, message: "Student not found." });
    student.facultyMentor = req.user._id; await student.save();
    await Mentor.findByIdAndUpdate(req.user._id, { $addToSet: { assignedStudents: student._id } });
    res.json({ success: true, message: `${student.name} assigned.` });
  } catch (e) { res.status(500).json({ success: false, message: "Server error." }); }
};
