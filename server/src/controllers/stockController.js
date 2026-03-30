import { Stock, StudentPurchase } from "../models/Stock.js";
import mongoose from "mongoose";
import Class from "../models/Class.js";12
import { createAutoTransaction } from "./TransactionController.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const PAYMENT_STATUS = ["PAID", "PENDING", "ADDED TO FEE"];

const normalizeCategory = (category) => (category === "SET" ? "SET" : "SINGLE_ITEM");
const normalizeSellingUnit = (category, sellingUnit) =>
  category === "SET" ? (sellingUnit === "SET" ? "SET" : "PIECE") : "PIECE";

const parseObjectId = (value, fieldName) => {
  if (!value) return { ok: true, value: null };
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return { ok: false, message: `Invalid ${fieldName}` };
  }
  return { ok: true, value: new mongoose.Types.ObjectId(value) };
};

const validateStockPayload = (body) => {
  const itemName = body.itemName?.trim();
  const category = normalizeCategory(body.category);
  const quantity = Number(body.quantity);
  const purchasePrice = Number(body.purchasePrice);
  const sellingPrice = Number(body.sellingPrice);
  const piecesPerSet = category === "SET" ? Number(body.piecesPerSet || 1) : 1;
  const sellingUnit = normalizeSellingUnit(category, body.sellingUnit);

  if (!itemName) return { ok: false, message: "Item name is required" };
  if (![quantity, purchasePrice, sellingPrice, piecesPerSet].every(Number.isFinite)) {
    return { ok: false, message: "Invalid numeric values" };
  }
  if (quantity < 0 || purchasePrice < 0 || sellingPrice < 0) {
    return { ok: false, message: "Quantity and prices must be 0 or greater" };
  }
  if (category === "SET" && piecesPerSet < 1) {
    return { ok: false, message: "Pieces per set must be at least 1" };
  }

  return {
    ok: true,
    value: { itemName, category, quantity, purchasePrice, sellingPrice, piecesPerSet, sellingUnit }
  };
};

const validatePurchasePayload = (body) => {
  const { studentId, classId, items, paymentStatus } = body;

  if (!mongoose.Types.ObjectId.isValid(studentId)) {
    return { ok: false, message: "Invalid student id" };
  }
  if (!mongoose.Types.ObjectId.isValid(classId)) {
    return { ok: false, message: "Invalid class id" };
  }
  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: "At least one item is required" };
  }
  if (!PAYMENT_STATUS.includes(paymentStatus)) {
    return { ok: false, message: "Invalid payment status" };
  }

  for (const item of items) {
    if (!mongoose.Types.ObjectId.isValid(item?.itemId)) {
      return { ok: false, message: "Invalid stock item id" };
    }
    const qty = Number(item?.qty);
    if (!Number.isFinite(qty) || qty < 1) {
      return { ok: false, message: "Item quantity must be at least 1" };
    }
  }

  return { ok: true };
};

const isSetSoldBySet = (stockItem) => stockItem.category === "SET" && stockItem.sellingUnit === "SET";
const isSetSoldByPiece = (stockItem) => stockItem.category === "SET" && stockItem.sellingUnit === "PIECE";

const getAvailablePieces = (stockItem) =>
  (stockItem.quantity * stockItem.piecesPerSet) + (stockItem.loosePieces || 0);

const deductStockForSale = (stockItem, qty) => {
  if (isSetSoldBySet(stockItem)) {
    if (stockItem.quantity < qty) {
      return {
        ok: false,
        message: `Not enough stock for ${stockItem.itemName}. Available: ${stockItem.quantity} set(s).`
      };
    }
    stockItem.quantity -= qty;
    return { ok: true };
  }

  if (isSetSoldByPiece(stockItem)) {
    const availablePieces = getAvailablePieces(stockItem);
    if (availablePieces < qty) {
      return {
        ok: false,
        message: `Not enough stock for ${stockItem.itemName}. Available: ${availablePieces} piece(s).`
      };
    }

    let loosePieces = stockItem.loosePieces || 0;
    if (loosePieces < qty) {
      const remainingNeed = qty - loosePieces;
      const setsToOpen = Math.ceil(remainingNeed / stockItem.piecesPerSet);

      if (stockItem.quantity < setsToOpen) {
        return {
          ok: false,
          message: `Not enough stock for ${stockItem.itemName}. Available: ${availablePieces} piece(s).`
        };
      }

      stockItem.quantity -= setsToOpen;
      loosePieces += setsToOpen * stockItem.piecesPerSet;
    }

    stockItem.loosePieces = loosePieces - qty;
    return { ok: true };
  }

  if (stockItem.quantity < qty) {
    return {
      ok: false,
      message: `Not enough stock for ${stockItem.itemName}. Available: ${stockItem.quantity} item(s).`
    };
  }

  stockItem.quantity -= qty;
  return { ok: true };
};

const restoreStockFromCancelledSale = (stockItem, qty) => {
  if (isSetSoldBySet(stockItem)) {
    stockItem.quantity += qty;
    return;
  }

  if (isSetSoldByPiece(stockItem)) {
    stockItem.loosePieces = (stockItem.loosePieces || 0) + qty;
    return;
  }

  stockItem.quantity += qty;
};

export const addStock = async (req, res) => {
  try {
    const ownerId = getOwnerId(req.user);
    const validated = validateStockPayload(req.body);
    if (!validated.ok) return res.status(400).json({ message: validated.message });

    const parsedClass = parseObjectId(req.body.classId, "class id");
    if (!parsedClass.ok) return res.status(400).json({ message: parsedClass.message });

    const { itemName, category, quantity, purchasePrice, sellingPrice, piecesPerSet, sellingUnit } = validated.value;
    const normalizedClassId = category === "SET" ? parsedClass.value : null;

    let stock = await Stock.findOne({
      ownerId,
      itemName,
      category,
      classId: normalizedClassId,
      sellingUnit
    });

    if (stock) {
      if (isSetSoldByPiece(stock) && stock.loosePieces > 0 && stock.piecesPerSet !== piecesPerSet) {
        return res.status(400).json({
          message: "Cannot change pieces per set while loose pieces exist"
        });
      }

      stock.quantity += quantity;
      stock.purchasePrice = purchasePrice;
      stock.piecesPerSet = piecesPerSet;
      stock.sellingPrice = sellingPrice;
      stock.sellingUnit = sellingUnit;
    } else {
      stock = new Stock({
        ownerId,
        itemName,
        category,
        classId: normalizedClassId,
        quantity,
        purchasePrice,
        piecesPerSet,
        sellingPrice,
        sellingUnit
      });
    }

    await stock.save();
    await stock.populate("classId", "name");

    if (quantity > 0 && purchasePrice >= 0) {
      await createAutoTransaction({
        type: "expense",
        category: "stock_purchase",
        amount: quantity * purchasePrice,
        description: `Stock Purchase - ${itemName}`,
        referenceId: new mongoose.Types.ObjectId(),
        referenceModel: "StockPurchase",
        createdBy: req.user?._id,
        ownerId,
        date: new Date()
      });
    }

    res.status(201).json(stock);
  } catch (err) {
    console.error("Add Stock Error:", err);
    res.status(500).json({ message: err?.message || "Failed to add stock" });
  }
};

export const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid stock id" });
    }

    const validated = validateStockPayload(req.body);
    if (!validated.ok) return res.status(400).json({ message: validated.message });

    const parsedClass = parseObjectId(req.body.classId, "class id");
    if (!parsedClass.ok) return res.status(400).json({ message: parsedClass.message });

    const stock = await Stock.findOne(buildOwnerFilter(req.user, { _id: id }));
    if (!stock) return res.status(404).json({ message: "Stock item not found" });

    const { itemName, category, quantity, purchasePrice, sellingPrice, piecesPerSet, sellingUnit } = validated.value;

    const changingPieceConfig = stock.category === "SET" && stock.sellingUnit === "PIECE" &&
      (stock.piecesPerSet !== piecesPerSet || sellingUnit !== "PIECE" || category !== "SET");

    if (changingPieceConfig && (stock.loosePieces || 0) > 0) {
      return res.status(400).json({
        message: "Cannot change set-piece configuration while loose pieces exist"
      });
    }

    stock.itemName = itemName;
    stock.category = category;
    stock.classId = category === "SET" ? parsedClass.value : null;
    stock.quantity = quantity;
    stock.purchasePrice = purchasePrice;
    stock.piecesPerSet = piecesPerSet;
    stock.sellingPrice = sellingPrice;
    stock.sellingUnit = sellingUnit;

    if (!(category === "SET" && sellingUnit === "PIECE")) {
      stock.loosePieces = 0;
    }

    const updated = await stock.save();
    await updated.populate("classId", "name");
    res.json(updated);
  } catch (err) {
    console.error("Update Stock error:", err);
    res.status(500).json({ message: err?.message || "Failed to update stock" });
  }
};

export const deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid stock id" });
    }

    const linkedToPurchase = await StudentPurchase.exists(buildOwnerFilter(req.user, { "items.itemId": id }));
    if (linkedToPurchase) {
      return res.status(400).json({
        message: "This stock item exists in purchase history and cannot be deleted"
      });
    }

    const deleted = await Stock.findOneAndDelete(buildOwnerFilter(req.user, { _id: id }));
    if (!deleted) return res.status(404).json({ message: "Stock not found" });
    res.json({ message: "Stock deleted" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete stock" });
  }
};

export const getStock = async (req, res) => {
  try {
    const ownerFilter = buildOwnerFilter(req.user);
    const stock = await Stock.find(ownerFilter).sort({ itemName: 1 }).lean();

    const classIds = [...new Set(stock.map((i) => i.classId).filter(Boolean).map((id) => String(id)))];
    const classes = await Class.find({ ...ownerFilter, _id: { $in: classIds } }).select("name").lean();
    const classMap = new Map(classes.map((c) => [String(c._id), c]));

    const response = stock.map((item) => ({
      ...item,
      classId: item.classId ? classMap.get(String(item.classId)) || null : null
    }));

    res.json(response);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch stock" });
  }
};

export const addStudentPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const ownerId = getOwnerId(req.user);
    const validated = validatePurchasePayload(req.body);
    if (!validated.ok) {
      session.endSession();
      return res.status(400).json({ message: validated.message });
    }

    const { studentId, classId, items, paymentStatus } = req.body;
    const isPaid = String(paymentStatus).toLowerCase() === "paid";

    session.startTransaction();
    let totalAmount = 0;
    const normalizedItems = [];

    for (const item of items) {
      const qty = Number(item.qty);
      const stockItem = await Stock.findOne({ _id: item.itemId, ownerId }).session(session);
      if (!stockItem) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: "Stock item not found" });
      }

      const deduction = deductStockForSale(stockItem, qty);
      if (!deduction.ok) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: deduction.message });
      }

      const itemTotal = qty * stockItem.sellingPrice;
      totalAmount += itemTotal;
      normalizedItems.push({
        itemId: stockItem._id,
        itemName: stockItem.itemName,
        qty,
        price: stockItem.sellingPrice,
        total: itemTotal
      });

      await stockItem.save({ session });
    }

    const [purchase] = await StudentPurchase.create([
      {
        studentId,
        classId,
        ownerId,
        items: normalizedItems,
        totalAmount,
        paymentStatus,
        addedToFeeSettled: false,
        linkedFeeMonth: "",
        linkedFeeYear: null,
        linkedStudentFeeId: null,
      }
    ], { session });

    await session.commitTransaction();
    session.endSession();

    const populatedPurchase = await StudentPurchase.findById(purchase._id)
      .populate("studentId", "studentName")
      .populate("classId", "name");

    if (isPaid) {
      const studentName = populatedPurchase?.studentId?.studentName || "Student";
      await createAutoTransaction({
        type: "income",
        category: "stationery_sale",
        amount: totalAmount,
        description: `Stationery - ${studentName}`,
        referenceId: purchase._id,
        referenceModel: "StudentPurchase",
        createdBy: req.user?._id,
        ownerId,
        date: new Date()
      });
    }

    res.status(201).json(populatedPurchase);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Add Purchase error:", err);
    res.status(500).json({ message: err?.message || "Failed to add purchase" });
  }
};

export const getStudentPurchases = async (req, res) => {
  try {
    const { classId } = req.query;
    const filter = buildOwnerFilter(req.user);
    if (classId && mongoose.Types.ObjectId.isValid(classId)) filter.classId = classId;

    const purchases = await StudentPurchase.find(filter)
      .populate("studentId", "studentName")
      .populate("classId", "name")
      .sort({ createdAt: -1 });

    res.json(purchases);
  } catch (err) {
    console.error("Get Student Purchases error:", err);
    res.status(500).json({ message: "Failed to fetch purchases" });
  }
};

export const updateStudentPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      session.endSession();
      return res.status(400).json({ message: "Invalid purchase id" });
    }

    const validated = validatePurchasePayload(req.body);
    if (!validated.ok) {
      session.endSession();
      return res.status(400).json({ message: validated.message });
    }

    const { studentId, classId, items, paymentStatus } = req.body;
    const isPaid = String(paymentStatus).toLowerCase() === "paid";

    session.startTransaction();
    const purchase = await StudentPurchase.findOne(buildOwnerFilter(req.user, { _id: id })).session(session);
    if (!purchase) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Purchase not found" });
    }

    const wasAlreadyPaid = String(purchase.paymentStatus || "").toLowerCase() === "paid";

    for (const oldItem of purchase.items) {
      const stockItem = await Stock.findOne({ _id: oldItem.itemId, ownerId: purchase.ownerId }).session(session);
      if (!stockItem) continue;

      restoreStockFromCancelledSale(stockItem, Number(oldItem.qty) || 0);
      await stockItem.save({ session });
    }

    let totalAmount = 0;
    const updatedItems = [];
    for (const item of items) {
      const qty = Number(item.qty);
      const stockItem = await Stock.findOne({ _id: item.itemId, ownerId: purchase.ownerId }).session(session);
      if (!stockItem) {
        await session.abortTransaction();
        session.endSession();
        return res.status(404).json({ message: "Stock item not found" });
      }

      const deduction = deductStockForSale(stockItem, qty);
      if (!deduction.ok) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ message: deduction.message });
      }

      const itemTotal = qty * stockItem.sellingPrice;
      totalAmount += itemTotal;
      updatedItems.push({
        itemId: stockItem._id,
        itemName: stockItem.itemName,
        qty,
        price: stockItem.sellingPrice,
        total: itemTotal
      });

      await stockItem.save({ session });
    }

    purchase.studentId = studentId;
    purchase.classId = classId;
    purchase.items = updatedItems;
    purchase.totalAmount = totalAmount;
    purchase.paymentStatus = paymentStatus;
    purchase.addedToFeeSettled = false;
    purchase.linkedFeeMonth = "";
    purchase.linkedFeeYear = null;
    purchase.linkedStudentFeeId = null;
    await purchase.save({ session });

    await session.commitTransaction();
    session.endSession();

    const populatedPurchase = await StudentPurchase.findById(id)
      .populate("studentId", "studentName")
      .populate("classId", "name");

    if (isPaid && !wasAlreadyPaid) {
      const studentName = populatedPurchase?.studentId?.studentName || "Student";
      await createAutoTransaction({
        type: "income",
        category: "stationery_sale",
        amount: totalAmount,
        description: `Stationery - ${studentName}`,
        referenceId: populatedPurchase._id,
        referenceModel: "StudentPurchase",
        createdBy: req.user?._id,
        ownerId: purchase.ownerId,
        date: new Date()
      });
    }

    res.json(populatedPurchase);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Update Purchase error:", err);
    res.status(500).json({ message: err?.message || "Failed to update purchase" });
  }
};

export const deleteStudentPurchase = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      session.endSession();
      return res.status(400).json({ message: "Invalid purchase id" });
    }

    session.startTransaction();
    const purchase = await StudentPurchase.findOne(buildOwnerFilter(req.user, { _id: id })).session(session);
    if (!purchase) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Purchase not found" });
    }

    for (const item of purchase.items) {
      const stockItem = await Stock.findOne({ _id: item.itemId, ownerId: purchase.ownerId }).session(session);
      if (!stockItem) continue;

      restoreStockFromCancelledSale(stockItem, Number(item.qty) || 0);
      await stockItem.save({ session });
    }

    await purchase.deleteOne({ session });
    await session.commitTransaction();
    session.endSession();

    res.json({ message: "Purchase deleted", id });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Delete Purchase error:", err);
    res.status(500).json({ message: "Failed to delete purchase" });
  }
};
