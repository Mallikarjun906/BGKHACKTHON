const jwt = require("jsonwebtoken");
const Student = require("../models/Student");
const Mentor = require("../models/Mentor");
const CompanyMentor = require("../models/CompanyMentor");

const getModel = (role) => ({ student: Student, faculty_mentor: Mentor, company_mentor: CompanyMentor }[role] || null);

const protect = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) {
      return res.status(401).json({ success: false, message: "Authentication required." });
    }
    const token = auth.split(" ")[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (e) {
      return res.status(401).json({ success: false, message: e.name === "TokenExpiredError" ? "Session expired." : "Invalid token." });
    }
    const Model = getModel(decoded.role);
    if (!Model) return res.status(401).json({ success: false, message: "Invalid token role." });
    const user = await Model.findById(decoded.id).select("-password");
    if (!user?.isActive) return res.status(401).json({ success: false, message: "User not found or deactivated." });
    req.user = user;
    req.userRole = decoded.role;
    next();
  } catch (err) {
    res.status(500).json({ success: false, message: "Auth error." });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const auth = req.headers.authorization;
    if (!auth?.startsWith("Bearer ")) return next();
    const token = auth.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const Model = getModel(decoded.role);
    if (Model) {
      const user = await Model.findById(decoded.id).select("-password");
      if (user?.isActive) { req.user = user; req.userRole = decoded.role; }
    }
    next();
  } catch { next(); }
};

module.exports = { protect, optionalAuth };
