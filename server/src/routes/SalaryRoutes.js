import express from "express";
import {protect,authorize} from "../middlewares/authMiddleware.js";
import {createSalary,getSalaries,markSalaryPaid,updateSalaryStatus,} from "../controllers/SalaryController.js";

const router=express.Router();

router.post("/",protect, authorize("principal"), createSalary);
router.get("/",protect, authorize("principal"), getSalaries);
router.put("/:id/pay",protect, authorize("principal"), markSalaryPaid)
router.put("/:id",protect, authorize("principal"), updateSalaryStatus);

export default router;
