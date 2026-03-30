import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import { addTerm,getTerms, updateTerm, deleteTerm } from "../controllers/termController.js";

const router=express.Router();

router.post("/",protect, authorize("principal","assistant"),addTerm);
router.get("/",protect,getTerms);
router.put("/:id",protect, authorize("principal","assistant"),updateTerm);
router.delete("/:id",protect, authorize("principal","assistant"),deleteTerm);

export default router;
