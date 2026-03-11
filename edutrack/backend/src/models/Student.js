const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const studentSchema = new mongoose.Schema(
  {
    studentId: { type: String, unique: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, default: "student", immutable: true },
    avatar: { type: String, default: "" },
    college: { type: String, trim: true },
    department: { type: String, trim: true },
    year: { type: Number, min: 1, max: 5 },
    cgpa: { type: Number, min: 0, max: 10 },
    careerDomain: { type: String, trim: true },
    targetRole: { type: String, trim: true },
    skills: [{ type: String }],
    bio: { type: String, maxlength: 500 },
    phone: { type: String },
    linkedIn: { type: String },
    github: { type: String },
    currentInternship: { type: mongoose.Schema.Types.ObjectId, ref: "Internship", default: null },
    facultyMentor: { type: mongoose.Schema.Types.ObjectId, ref: "Mentor", default: null },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
    resumeUrl: { type: String },
    roadmapProgress: { type: mongoose.Schema.Types.ObjectId, ref: "RoadmapProgress" },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

studentSchema.pre("save", async function (next) {
  if (this.isNew && !this.studentId) {
    const { generateStudentId } = require("../utils/generateStudentId");
    this.studentId = await generateStudentId();
  }
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  next();
});

studentSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

studentSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("Student", studentSchema);
