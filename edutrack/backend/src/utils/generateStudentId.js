const mongoose = require("mongoose");

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.models.Counter || mongoose.model("Counter", counterSchema);

const generateStudentId = async () => {
  const year = new Date().getFullYear();
  const counter = await Counter.findByIdAndUpdate(
    `student_${year}`,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `EDU-${year}-${String(counter.seq).padStart(4, "0")}`;
};

module.exports = { generateStudentId, Counter };
