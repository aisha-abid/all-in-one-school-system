import mongoose from "mongoose";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const termSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  startDate: {
    type: Date,
    required: true,
  },
  endDate: {
    type: Date,
    required: true,
  },
  exam: {
    type: String,
    enum: ["Mid", "Final"],
    required: true,
  },
  status: {
    type: String,
    enum: ["Active", "Upcoming", "Completed"],
    default: "Upcoming",
  },
  months: [{
    type: String,
    enum: MONTH_NAMES,
  }],
}, { timestamps: true });

termSchema.index(
  { ownerId: 1, name: 1 },
  {
    unique: true,
    collation: { locale: "en", strength: 2 },
  }
);

export default mongoose.model("Term", termSchema);
