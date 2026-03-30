import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    teacherName: {
      type: String,
      required: true,
    },

    gender: {
      type: String,
      enum: ["male", "female"],
      default: "",
    },

    cnic: {
      type: String,
      default: "",
    },

    mobileNumber: {
      type: String,
      required: true,
    },

    emergencyName: {
      type: String,
      default: "",
    },

    emergencyNumber: {
      type: String,
      default: "",
    },

    qualification: {
      type: String,
      default: "",
    },

    specialization: {
      type: String,
      default: "",
    },

    previousSchool: {
      type: String,
      default: "",
    },

    experience: {
      type: String,
      default: "",
    },

    joiningDate: {
      type: String, // date input string hi bhej raha hai
      default: "",
    },

    certifications: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    department: {
      type: String,
      default: "",
    },


    designation: {
      type: String,
      default: "",
    },

    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract"],
      default: "",
    },

    address: {
      type: String,
      default: "",
    },

    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Teacher", teacherSchema);
