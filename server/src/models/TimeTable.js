import mongoose from "mongoose";

const timeTableSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  className: {
    type: String,
    required: true,
  },
  subjectName: {
    type: String,
    required: true,
  },
  teacherName: {
    type: String,
    required: true,
  },
  day: {
    type: String,
    required: true,
    enum: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  },
  periodNumber: {
    type: Number,
    required: true,
  },
  startTime: {
    type: String,
    required: true,
  },
  endTime: {
    type: String,
    required: true,
  },
  room: {
    type: String,
    required: true,
  }
}, { timestamps: true });

export default mongoose.model("TimeTable", timeTableSchema);
