import express from "express";
import {
  createAssistant,
  getAssistants,
  toggleStatus,
  deleteAssistant,
  getMyProfile,
  updateProfile,
  changePassword,
} from "../controllers/assistantController.js";
import { protect,authorize } from "../middlewares/authMiddleware.js";

const router =express.Router();

router.get("/me", protect, getMyProfile);
router.put("/update-profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);

router.get("/assistants", protect, authorize("principal"), getAssistants);
router.post("/assistant", protect, authorize("principal"), createAssistant);
router.put("/assistant/:id/status", protect, authorize("principal"), toggleStatus);
router.delete("/assistant/:id", protect, authorize("principal"), deleteAssistant);

export default router;
