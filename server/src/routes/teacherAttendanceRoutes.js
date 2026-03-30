import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
  markTeacherAttendance,
  bulkMarkTeacherAttendance,
  getTeacherAttendanceByDate,
  getTeacherLeaves,
  getTeacherMonthlyReport,
  getTeacherYearlyReport,
  getTeacherTermReport,
} from "../controllers/teacherAttendanceController.js";

const router = express.Router();

router.post("/mark", protect, authorize("principal", "assistant"), markTeacherAttendance);
router.post("/bulk", protect, authorize("principal", "assistant"), bulkMarkTeacherAttendance);
router.get("/date", protect, authorize("principal", "assistant"), getTeacherAttendanceByDate);
router.get("/leaves", protect, authorize("principal", "assistant"), getTeacherLeaves);
router.get("/monthly", protect, authorize("principal", "assistant"), getTeacherMonthlyReport);
router.get("/yearly", protect, authorize("principal", "assistant"), getTeacherYearlyReport);
router.get("/term", protect, authorize("principal", "assistant"), getTeacherTermReport);

export default router;
