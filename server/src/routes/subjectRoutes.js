import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { addSubject, getSubjectsByClass, deleteSubject, updateSubject } from "../controllers/subjectController.js";

const router=express.Router();

router.post("/",protect,authorize("principal","assistant"), addSubject);
router.get("/",protect,authorize("principal","assistant"), getSubjectsByClass);
router.put("/:id",protect,authorize("principal","assistant"), updateSubject);
router.delete("/:id",protect,authorize("principal","assistant"), deleteSubject);

export default router;
