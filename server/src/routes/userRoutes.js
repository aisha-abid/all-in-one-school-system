import express from "express"
import {
    getMyProfile,
    updateProfile,
    changePassword,
    getAssistants,
    createAssistant,
    toggleAssistantStatus,
    deleteAssistant
} from "../controllers/UserController.js"
import { protect, authorize } from "../middlewares/authMiddleware.js"

const router = express.Router()

// ── Profile routes — login hona zaroori hai ──
router.get("/me",                protect, getMyProfile)
router.put("/update-profile",    protect, updateProfile)
router.put("/change-password",   protect, changePassword)

// ── Assistant routes — sirf principal ──
router.get("/assistants",        protect, authorize("principal"), getAssistants)
router.post("/assistant",        protect, authorize("principal"), createAssistant)
router.put("/assistant/:id/status", protect, authorize("principal"), toggleAssistantStatus)
router.delete("/assistant/:id",  protect, authorize("principal"), deleteAssistant)

export default router