const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const companyMentorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, default: "company_mentor", immutable: true },
    avatar: { type: String, default: "" },
    company: { type: String, required: true, trim: true },
    designation: { type: String, trim: true },
    department: { type: String, trim: true },
    industry: { type: String, trim: true },
    companyWebsite: { type: String, trim: true },
    bio: { type: String, maxlength: 500 },
    phone: { type: String },
    assignedInterns: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    internships: [{ type: mongoose.Schema.Types.ObjectId, ref: "Internship" }],
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

companyMentorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

companyMentorSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

companyMentorSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("CompanyMentor", companyMentorSchema);
