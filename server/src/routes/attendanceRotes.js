import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
  markAttendance,
  bulkMarkAttendance,
  getAttendanceByDate,
  getMonthlyReport,
  getYearlyReport,
  getTermReport,
  getStudentLeaves,
} from "../controllers/attendanceController.js";

const router = express.Router()

router.post("/mark", protect, authorize("principal", "assistant"), markAttendance)
router.post("/bulk", protect, authorize("principal", "assistant"), bulkMarkAttendance)
router.get("/by-date", protect, authorize("principal", "assistant"), getAttendanceByDate)
router.get("/monthly", protect, authorize("principal", "assistant"), getMonthlyReport)
router.get("/yearly", protect, authorize("principal", "assistant"), getYearlyReport)
router.get("/term", protect, authorize("principal", "assistant"), getTermReport)
router.get("/student-leaves",protect, authorize("principal", "assistant"),getStudentLeaves);

export default router
