const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const mentorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, default: "faculty_mentor", immutable: true },
    avatar: { type: String, default: "" },
    employeeId: { type: String, unique: true, sparse: true },
    department: { type: String, trim: true },
    designation: { type: String, trim: true },
    college: { type: String, trim: true },
    specialization: [{ type: String }],
    bio: { type: String, maxlength: 500 },
    phone: { type: String },
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  { timestamps: true }
);

mentorSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

mentorSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

mentorSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model("Mentor", mentorSchema);
