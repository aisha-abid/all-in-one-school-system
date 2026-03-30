import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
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
    type:String,
     default:"",
  },
  },
  
  { timestamps: true }
);

attendanceSchema.index({ ownerId: 1, student: 1, date: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);
