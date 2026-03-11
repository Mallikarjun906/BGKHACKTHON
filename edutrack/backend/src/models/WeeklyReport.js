const mongoose = require("mongoose");

const weeklyReportSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    internship: { type: mongoose.Schema.Types.ObjectId, ref: "Internship", required: true },
    facultyMentor: { type: mongoose.Schema.Types.ObjectId, ref: "Mentor" },
    companyMentor: { type: mongoose.Schema.Types.ObjectId, ref: "CompanyMentor" },
    weekNumber: { type: Number, required: true, min: 1 },
    reportDate: { type: Date, default: Date.now },
    tasksCompleted: { type: String, required: true, trim: true },
    skillsLearned: { type: [String], default: [] },
    problemsFaced: { type: String, trim: true },
    learningsSummary: { type: String, required: true, trim: true },
    nextWeekPlan: { type: String, trim: true },
    hoursWorked: { type: Number, min: 0, max: 168 },
    progressPercentage: { type: Number, min: 0, max: 100 },
    facultyFeedback: { type: String },
    companyFeedback: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    status: { type: String, enum: ["submitted", "reviewed", "approved"], default: "submitted" },
  },
  { timestamps: true }
);

weeklyReportSchema.index({ student: 1, internship: 1, weekNumber: 1 }, { unique: true });

module.exports = mongoose.model("WeeklyReport", weeklyReportSchema);
