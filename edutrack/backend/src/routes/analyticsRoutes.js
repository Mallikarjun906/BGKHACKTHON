const express = require("express");
const r = express.Router();
const { getAnalytics } = require("../controllers/studentController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
r.get("/student/:studentId", protect, authorizeRoles("student", "faculty_mentor", "company_mentor"), getAnalytics);
module.exports = r;
