import express from "express";
import {protect,authorize} from "../middlewares/authMiddleware.js";

const router=express.Router();

router.get(
    "/dashboard",
    protect,
    authorize("principal"),
    (req,res)=>{
        res.json({message:"Welcome Principal Dashboard"});
    }
);

export default router;