import mongoose from "mongoose";

const teacherAttendanceSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD
      required: true,
    },
    status: {
      type: String,
      enum: ["Present", "Absent", "Leave"],
      required: true,
    },
    reason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Ek teacher ka ek din mein sirf ek record
teacherAttendanceSchema.index({ ownerId: 1, teacher: 1, date: 1 }, { unique: true });

export default mongoose.model("TeacherAttendance", teacherAttendanceSchema);
