import mongoose from "mongoose";

const academicPlanSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true,
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true,
  },
  term: {
    type: String,
    required: true,
  },
  month: {
    type: String,
    required: true,
  },
  chapter: {
    type: String,
    required: true,
  },
  teacher: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["Pending", "In Progress", "Completed"],
    default: "Pending",
  },
}, { timestamps: true });

export default mongoose.model("AcademicPlan", academicPlanSchema);
