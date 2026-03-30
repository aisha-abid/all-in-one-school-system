import mongoose from "mongoose";
import Student from "../models/Student.js";
import Assessment from "../models/Assessment.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const normalize = (value) => String(value || "").trim();

const normalizeStatus = (status) => {
  const value = normalize(status).toLowerCase();
  if (value === "conducted") return "completed";
  return value;
};

const validateDate = (date) => /^\d{4}-\d{2}-\d{2}$/.test(String(date || ""));

const validateAssessmentPayload = (payload) => {
  const required = ["classId", "subject", "type", "term", "date", "marks"];
  for (const field of required) {
    if (!payload[field]) return `${field} is required`;
  }

  if (!["monthly", "mids", "finals"].includes(payload.type)) {
    return "Invalid assessment type";
  }

  if (!validateDate(payload.date)) {
    return "Invalid date format (YYYY-MM-DD required)";
  }

  const marks = Number(payload.marks);
  if (!Number.isFinite(marks) || marks <= 0) {
    return "marks must be a number greater than 0";
  }

  if (payload.type === "monthly" && !payload.month) {
    return "month is required for monthly assessments";
  }

  if (!Array.isArray(payload.chapters) || payload.chapters.length === 0) {
    return "At least one chapter is required";
  }

  return null;
};

const buildPayload = (body) => ({
  classId: body.classId,
  subject: normalize(body.subject),
  type: normalize(body.type).toLowerCase(),
  term: normalize(body.term),
  month: normalize(body.type).toLowerCase() === "monthly" ? normalize(body.month) : "",
  chapters: Array.isArray(body.chapters)
    ? [...new Set(body.chapters.map((c) => normalize(c)).filter(Boolean))]
    : [],
  date: normalize(body.date),
  marks: Number(body.marks),
  status: normalizeStatus(body.status) || "planned",
});

export const createAssessment = async (req, res) => {
  try {
    const payload = buildPayload(req.body);
    const ownerId = getOwnerId(req.user);
    const validationError = validateAssessmentPayload(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (!["planned", "completed"].includes(payload.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const duplicate = await Assessment.findOne({
      ownerId,
      classId: payload.classId,
      subject: payload.subject,
      type: payload.type,
      term: payload.term,
      month: payload.month,
      date: payload.date,
    });
    if (duplicate) {
      return res.status(400).json({ message: "Assessment already exists for this class/subject/date" });
    }

    const data = await Assessment.create({ ...payload, ownerId });
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message || "Create failed" });
  }
};

export const getAllAssessments=async(req,res)=>{
  try{
    const data = await Assessment.find(buildOwnerFilter(req.user)).sort({date:1});
    res.json(data);
  }catch(err){
    res.status(500).json({message:"Fetch Failed"})
  }
}

export const getAssessmentsByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { type, month, term } = req.query;

    const filter = buildOwnerFilter(req.user, { classId });

    if (type) filter.type = type;
    if (month) filter.month = month;
    if (term) filter.term = term;

    const data = await Assessment.find(filter).sort({ date: 1 });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Fetch failed" });
  }
};

export const updateAssessment = async (req, res) => {
  try {
    const existing = await Assessment.findOne(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!existing) {
      return res.status(404).json({ message: "Assessment not found" });
    }

    const payload = buildPayload({
      classId: req.body.classId ?? existing.classId,
      subject: req.body.subject ?? existing.subject,
      type: req.body.type ?? existing.type,
      term: req.body.term ?? existing.term,
      month: req.body.month ?? existing.month,
      chapters: Array.isArray(req.body.chapters) ? req.body.chapters : existing.chapters,
      date: req.body.date ?? existing.date,
      marks: req.body.marks ?? existing.marks,
      status: req.body.status ?? existing.status,
    });

    const validationError = validateAssessmentPayload(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    if (!["planned", "completed"].includes(payload.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const duplicate = await Assessment.findOne({
      ownerId: existing.ownerId,
      _id: { $ne: req.params.id },
      classId: payload.classId,
      subject: payload.subject,
      type: payload.type,
      term: payload.term,
      month: payload.month,
      date: payload.date,
    });
    if (duplicate) {
      return res.status(400).json({ message: "Assessment already exists for this class/subject/date" });
    }

    const updated = await Assessment.findOneAndUpdate(buildOwnerFilter(req.user, { _id: req.params.id }), payload, {
      new: true,
      runValidators: true,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message || "Update failed" });
  }
};

export const deleteAssessment = async (req, res) => {
  try {
    const deleted = await Assessment.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!deleted) {
      return res.status(404).json({ message: "Assessment not found" });
    }
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message || "Delete failed" });
  }
};


export const saveStudentMarks = async (req, res) => {
  try {
    const { studentId, assessmentId, marks } = req.body;
    if (!studentId || !assessmentId || marks === undefined || marks === null) {
      return res.status(400).json({ message: "studentId, assessmentId and marks are required" });
    }
    if (!mongoose.Types.ObjectId.isValid(studentId) || !mongoose.Types.ObjectId.isValid(assessmentId)) {
      return res.status(400).json({ message: "Invalid studentId or assessmentId" });
    }

    const assessment = await Assessment.findOne(buildOwnerFilter(req.user, { _id: assessmentId }));
    if (!assessment) {
      return res.status(404).json({ message: "Assessment not found" });
    }
    if (assessment.status !== "completed") {
      return res.status(400).json({ message: "Marks can only be entered for completed assessments" });
    }

    const numericMarks = Number(marks);
    if (!Number.isFinite(numericMarks) || numericMarks < 0 || numericMarks > Number(assessment.marks)) {
      return res.status(400).json({ message: `marks must be between 0 and ${assessment.marks}` });
    }

    const student = await Student.findOne(buildOwnerFilter(req.user, { _id: studentId }));
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    if (String(student.studentClass) !== String(assessment.classId)) {
      return res.status(400).json({ message: "Student class does not match assessment class" });
    }

    if (student.marks && typeof student.marks.set === "function") {
      student.marks.set(String(assessmentId), numericMarks);
    } else {
      student.marks = {
        ...(student.marks || {}),
        [String(assessmentId)]: numericMarks,
      };
    }

    await student.save();

    res.json({
      success: true,
      student: typeof student?.toObject === "function"
        ? student.toObject({ flattenMaps: true })
        : student
    });

  } catch (error) {
    console.error("SAVE MARKS ERROR:", error);
    res.status(500).json({ message: "Server error" });
  }
};

