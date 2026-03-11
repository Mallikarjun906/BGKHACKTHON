const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Mentor = require("../models/Mentor");
const CompanyMentor = require("../models/CompanyMentor");
const { sendWelcomeEmail } = require("../utils/emailService");

const signToken = (id, role) => jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

const sendResponse = (user, role, code, res) => {
  const token = signToken(user._id, role);
  const safeUser = user.toSafeObject ? user.toSafeObject() : user.toObject();
  return res.status(code).json({ success: true, token, role, user: safeUser });
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, role = "student", college, department, year, company, designation, industry } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email, password required." });
    if (password.length < 6) return res.status(400).json({ success: false, message: "Password min 6 characters." });

    const [s, m, c] = await Promise.all([Student.findOne({ email }), Mentor.findOne({ email }), CompanyMentor.findOne({ email })]);
    if (s || m || c) return res.status(409).json({ success: false, message: "Email already registered." });

    let user;
    if (role === "student") user = await Student.create({ name, email, password, college, department, year });
    else if (role === "faculty_mentor") user = await Mentor.create({ name, email, password, department, designation, college });
    else if (role === "company_mentor") {
      if (!company) return res.status(400).json({ success: false, message: "Company name required." });
      user = await CompanyMentor.create({ name, email, password, company, designation, department, industry });
    } else return res.status(400).json({ success: false, message: "Invalid role." });

    sendWelcomeEmail({ email: user.email, name: user.name, role, studentId: role === "student" ? user.studentId : null }).catch(console.error);
    return sendResponse(user, role, 201, res);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ success: false, message: "Email already registered." });
    console.error(err);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ success: false, message: "Email and password required." });

    let user = null, detectedRole = role;
    if (role) {
      const Model = { student: Student, faculty_mentor: Mentor, company_mentor: CompanyMentor }[role];
      if (!Model) return res.status(400).json({ success: false, message: "Invalid role." });
      user = await Model.findOne({ email }).select("+password");
    } else {
      const [s, m, c] = await Promise.all([
        Student.findOne({ email }).select("+password"),
        Mentor.findOne({ email }).select("+password"),
        CompanyMentor.findOne({ email }).select("+password"),
      ]);
      if (s) { user = s; detectedRole = "student"; }
      else if (m) { user = m; detectedRole = "faculty_mentor"; }
      else if (c) { user = c; detectedRole = "company_mentor"; }
    }

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }
    if (!user.isActive) return res.status(403).json({ success: false, message: "Account deactivated." });
    await user.constructor.findByIdAndUpdate(user._id, { lastLogin: new Date() });
    return sendResponse(user, detectedRole, 200, res);
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error." });
  }
};

exports.getMe = (req, res) => res.json({ success: true, user: req.user, role: req.userRole });
exports.logout = (req, res) => res.json({ success: true, message: "Logged out." });
