import express from "express";
import {protect,authorize} from "../middlewares/authMiddleware.js";
import {
    addStock,
    updateStock,
    deleteStock,
    getStock,
    addStudentPurchase,
    getStudentPurchases,
    updateStudentPurchase,
    deleteStudentPurchase
} from "../controllers/stockController.js";

const router = express.Router();

// ── Stock ─────────────────────────────────────────────
router.post("/stock", protect,authorize("principal","assistant"), addStock);
router.get("/stock",  protect, authorize("principal","assistant"), getStock);
router.put("/stock/:id",protect,authorize("principal","assistant"), updateStock);
router.delete("/stock/:id",protect,authorize("principal","assistant"), deleteStock);

// ── Student Purchases ─────────────────────────────────
router.post("/purchase",protect,authorize("principal","assistant"), addStudentPurchase);
router.get("/purchases",protect,authorize("principal","assistant"), getStudentPurchases);
router.put("/purchase/:id",protect,authorize("principal","assistant"), updateStudentPurchase);
router.delete("/purchase/:id",protect,authorize("principal","assistant"), deleteStudentPurchase);

export default router;
