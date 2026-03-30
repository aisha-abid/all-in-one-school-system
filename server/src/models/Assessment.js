import mongoose from "mongoose";

const assessmentSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    classId: { type: mongoose.Schema.Types.ObjectId,ref:"Class", required: true },   // "Class 1"
    subject: { type: String, required: true },
    type: {
      type: String,
      enum: ["monthly", "mids", "finals"],
      required: true
    },
    term: { type: String, required: true },
    month: { type: String },                     // only for monthly
    chapters: [{ type: String }],
    date: { type: String, required: true },
    marks: { type: Number, required: true },
    status: {
      type: String,
      enum: ["planned", "completed"],
      default: "planned"
    }
  },
  { timestamps: true }
);

assessmentSchema.index({
  ownerId: 1,
  classId: 1,
  subject: 1,
  type: 1,
  term: 1,
  month: 1,
  date: 1,
});

export default mongoose.model("Assessment", assessmentSchema);
