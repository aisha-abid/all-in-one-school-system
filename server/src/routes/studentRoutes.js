import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { addStudent,
    getAllStudents,
    updateStudent,
    deleteStudent,
    promoteStudentsToClass,} from "../controllers/studentController.js"
const router=express.Router();



router.post("/add", protect, authorize("principal", "assistant"), addStudent);
router.get("/all", protect, authorize("principal", "assistant"), getAllStudents);
router.put("/update/:id", protect, authorize("principal", "assistant"), updateStudent);
router.delete("/delete/:id", protect, authorize("principal", "assistant"), deleteStudent);
router.post("/promote-class", protect, authorize("principal", "assistant"), promoteStudentsToClass);

export default router;
