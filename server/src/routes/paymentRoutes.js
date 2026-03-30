import express from "express";
import {protect,authorize} from "../middlewares/authMiddleware.js";
import {setClassFee,getClassFee,addStudentFee,updateStudentFee,getStudentFeesByClass,getStudentFees} from "../controllers/paymentController.js"


const router=express.Router();

router.post("/class-fee",protect,authorize("principal"), setClassFee);
router.get("/class-fee/:classId",protect,authorize("principal"), getClassFee);

router.post("/student-fee",protect,authorize("principal"), addStudentFee);
router.put("/student-fee/:id",protect,authorize("principal"), updateStudentFee);
router.get("/student-fee",protect,authorize("principal"), getStudentFees);
router.get("/student-fee/class/:classId",protect,authorize("principal"), getStudentFeesByClass);

export default router;
