// models/StudentFee.js
import mongoose from "mongoose";

const studentFeeSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    studentId: {
      type: String,
      required: true,
    },

    classId: {
      type: String,
      required: true,
    },

    month: {
      type: String,
      required: true,
    },

    year: {
      type: Number,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    discount:{
      type:Number,
      min:0,
    },
    stationeryAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    fine:{
      type:Number,
      min:0,
    },

    status: {
      type: String,
      enum: ["paid", "unpaid"],
      default: "unpaid",
    },

    paidDate: {
      type: String, // yyyy-mm-dd
    },
  },
  { timestamps: true }
);

// prevent duplicate record for same month
studentFeeSchema.index(
  { ownerId: 1, studentId: 1, month: 1, year: 1 },
  { unique: true }
);

export default mongoose.model("StudentFee", studentFeeSchema);
