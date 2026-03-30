import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
  createAssessment,
  getAssessmentsByClass,
  updateAssessment,
  deleteAssessment,
  saveStudentMarks,
  getAllAssessments
} from "../controllers/assessmentController.js";

const router = express.Router();

router.post("/", protect, authorize("principal", "assistant"), createAssessment);
router.get("/", protect, authorize("principal", "assistant"), getAllAssessments);
router.get("/class/:classId", protect, authorize("principal", "assistant"), getAssessmentsByClass);

router.post("/marks", protect, authorize("principal", "assistant"), saveStudentMarks);
router.put("/:id", protect, authorize("principal", "assistant"), updateAssessment);
router.delete("/:id", protect, authorize("principal", "assistant"), deleteAssessment);

export default router;
