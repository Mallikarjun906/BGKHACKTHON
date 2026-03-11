const mongoose = require("mongoose");

const milestoneSchema = new mongoose.Schema({
  week: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  tasks: [{ type: String }],
  isCompleted: { type: Boolean, default: false },
  completedAt: { type: Date },
  notes: { type: String },
  skillsGained: [{ type: String }],
});

const roadmapProgressSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true, unique: true },
    domain: { type: String, required: true },
    targetRole: { type: String, required: true },
    startedAt: { type: Date, default: Date.now },
    milestones: [milestoneSchema],
    totalMilestones: { type: Number, default: 0 },
    completedMilestones: { type: Number, default: 0 },
    overallProgress: { type: Number, default: 0, min: 0, max: 100 },
    skillsAcquired: [
      {
        skill: String,
        level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
        acquiredAt: { type: Date, default: Date.now },
      },
    ],
    weeklyLogs: [
      {
        week: Number,
        summary: String,
        skillsLearned: [String],
        hoursSpent: Number,
        loggedAt: { type: Date, default: Date.now },
      },
    ],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

roadmapProgressSchema.pre("save", function (next) {
  if (this.milestones && this.milestones.length > 0) {
    this.totalMilestones = this.milestones.length;
    this.completedMilestones = this.milestones.filter((m) => m.isCompleted).length;
    this.overallProgress = Math.round((this.completedMilestones / this.totalMilestones) * 100);
  }
  next();
});

module.exports = mongoose.model("RoadmapProgress", roadmapProgressSchema);
