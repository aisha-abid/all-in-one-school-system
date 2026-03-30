import express from "express";
import {
  addTransaction,
  getTransactions,
  getMonthlySummary,
  deleteTransaction,
} from "../controllers/TransactionController.js";
import { protect, authorize } from "../middlewares/authMiddleware.js";

const router = express.Router();

// Manual add (only allowed categories in controller)
router.post("/add", protect, authorize("principal"), addTransaction);

// All transactions with filters
router.get("/all", protect, authorize("principal"), getTransactions);

// Monthly summary
router.get("/summary", protect, authorize("principal"), getMonthlySummary);

// Delete (only manual entries)
router.delete("/:id", protect, authorize("principal"), deleteTransaction);

export default router;
