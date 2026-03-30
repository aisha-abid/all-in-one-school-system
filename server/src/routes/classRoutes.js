import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { createClass,getClasses,updateClass,deleteClass, assignClassIncharge } from "../controllers/classController.js";

const router=express.Router();

router.post("/",protect,authorize("principal","assistant"),createClass);
router.get("/",protect,authorize("principal","assistant"), getClasses);
router.put("/:id",protect,authorize("principal","assistant"), updateClass);
router.delete("/:id",protect,authorize("principal","assistant"), deleteClass);
router.post("/assign-incharge",protect,authorize("principal","assistant"), assignClassIncharge);

export default router;
