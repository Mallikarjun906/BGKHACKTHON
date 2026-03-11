const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    facultyMentor: { type: mongoose.Schema.Types.ObjectId, ref: "Mentor" },
    companyMentor: { type: mongoose.Schema.Types.ObjectId, ref: "CompanyMentor" },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    domain: { type: String, trim: true },
    description: { type: String, trim: true },
    location: { type: String, trim: true },
    mode: { type: String, enum: ["remote", "on-site", "hybrid"], default: "remote" },
    stipend: { type: Number, default: 0 },
    duration: { type: Number },
    startDate: { type: Date },
    endDate: { type: Date },
    submittedAt: { type: Date, default: Date.now },
    approvedAt: { type: Date },
    completedAt: { type: Date },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "ongoing", "completed", "cancelled"],
      default: "pending",
    },
    facultyNotes: { type: String },
    companyNotes: { type: String },
    rejectionReason: { type: String },
    offerLetterUrl: { type: String },
    certificateUrl: { type: String },
    isVerifiedByCompany: { type: Boolean, default: false },
    completionFeedback: { type: String },
    rating: { type: Number, min: 1, max: 5 },
    completionEmailSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Internship", internshipSchema);
