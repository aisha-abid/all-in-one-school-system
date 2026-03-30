import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
  addTimeTable,
  getTimeTables,
  updateTimeTable,
  deleteTimeTable
} from "../controllers/timeTableController.js";

const router = express.Router();

router.post("/",protect, authorize("principal", "assistant"), addTimeTable);
router.get("/",protect, authorize("principal", "assistant"), getTimeTables);
router.put("/:id",protect, authorize("principal", "assistant"), updateTimeTable);
router.delete("/:id",protect, authorize("principal", "assistant"), deleteTimeTable);

export default router;
