import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
    addTeacher,
    getAllTeachers,
    updateTeacher,
    deleteTeacher,
    getTeacherById,
} from "../controllers/teacherController.js";

const router = express.Router();

router.post("/add",protect, authorize("principal","assistant"), addTeacher);
router.get("/all",protect, getAllTeachers);
router.get("/:id",protect, getTeacherById);
router.put("/update/:id",protect, authorize("principal","assistant"), updateTeacher);
router.delete("/delete/:id",protect,authorize("principal","assistant"), deleteTeacher);

export default router;
