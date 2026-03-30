import express from "express";
import {protect, authorize} from "../middlewares/authMiddleware.js"
import { addPlan, getPlans, deletePlan, updatePlan } from "../controllers/AcademicController.js"

const router = express.Router();

router.post("/", protect, authorize("principal", "assistant"), addPlan);
router.get("/", protect, authorize("principal", "assistant"), getPlans);
router.put("/plan/:id", protect, authorize("principal", "assistant"), updatePlan);
router.delete("/:id", protect, authorize("principal", "assistant"), deletePlan);

export default router;
