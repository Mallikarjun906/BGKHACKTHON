const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.userRole)) {
    return res.status(403).json({ success: false, message: `Access denied. Required roles: ${roles.join(", ")}` });
  }
  next();
};

module.exports = {
  authorizeRoles,
  isStudent: authorizeRoles("student"),
  isFacultyMentor: authorizeRoles("faculty_mentor"),
  isCompanyMentor: authorizeRoles("company_mentor"),
  isMentor: authorizeRoles("faculty_mentor", "company_mentor"),
};
