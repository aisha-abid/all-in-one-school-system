// models/ClassFee.js
import mongoose from "mongoose";

const classFeeSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    classId: {
      type: String,
      required: true,
    },

    fees: 
    { 
      type: Map, 
      of: Number,
       default: {} 
      },

    year: {
      type: Number,
      required: true,
      default: new Date().getFullYear(),
    },
  },
  { timestamps: true }
);

classFeeSchema.index({ ownerId: 1, classId: 1 }, { unique: true });

export default mongoose.model("ClassFee", classFeeSchema);
