import mongoose from "mongoose";

const StockSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  itemName: { type: String, required: true, trim: true },

  category: {
    type: String,
    enum: ["SET", "SINGLE_ITEM"],
    default: "SINGLE_ITEM"
  },

  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    default: null
  },

  quantity: { type: Number, required: true, min: 0 },
  purchasePrice: { type: Number, required: true, min: 0 },
  piecesPerSet: { type: Number, default: 1, min: 1 },
  loosePieces: { type: Number, default: 0, min: 0 },
  costPrice: { type: Number, default: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  totalInvestment: { type: Number, default: 0 },

  sellingUnit: {
    type: String,
    enum: ["PIECE", "SET"],
    default: "PIECE"
  }

}, { timestamps: true });

StockSchema.pre("save", async function() {
  if (this.category === "SET") {
    if (this.sellingUnit === "PIECE") {
      this.costPrice = this.piecesPerSet > 0
        ? this.purchasePrice / this.piecesPerSet
        : this.purchasePrice;

      if (!Number.isFinite(this.loosePieces) || this.loosePieces < 0) {
        this.loosePieces = 0;
      }
    } else {
      this.costPrice = this.purchasePrice;
      this.loosePieces = 0;
    }
  } else {
    this.costPrice = this.purchasePrice;
    this.piecesPerSet = 1;
    this.sellingUnit = "PIECE";
    this.loosePieces = 0;
    this.classId = null;
  }

  if (this.category === "SET" && this.sellingUnit === "PIECE") {
    const setEquivalent = this.quantity + (this.loosePieces / this.piecesPerSet);
    this.totalInvestment = setEquivalent * this.purchasePrice;
  } else {
    this.totalInvestment = this.quantity * this.purchasePrice;
  }
});

const StudentPurchaseSchema = new mongoose.Schema({
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
  classId:   { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
  items: [
    {
      itemId: { type: mongoose.Schema.Types.ObjectId, ref: "Stock" },
      itemName: String,
      qty: Number,
      price: Number,
      total: Number
    }
  ],
  totalAmount: Number,
  paymentStatus: {
    type: String,
    enum: ["PAID", "PENDING", "ADDED TO FEE"],
    default: "PENDING"
  },
  addedToFeeSettled: {
    type: Boolean,
    default: false,
  },
  linkedFeeMonth: {
    type: String,
    default: "",
  },
  linkedFeeYear: {
    type: Number,
    default: null,
  },
  linkedStudentFeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "StudentFee",
    default: null,
  },
  date: {
    type: String,
    required: true,
    default: () => new Date().toISOString().split("T")[0]
  }
}, { timestamps: true });

export const Stock = mongoose.model("Stock", StockSchema);
export const StudentPurchase = mongoose.model("StudentPurchase", StudentPurchaseSchema);
