import ClassFee from "../models/ClassFee.js";
import StudentFee from "../models/StudentFee.js";
import Student from "../models/Student.js";
import { StudentPurchase } from "../models/Stock.js";
import { createAutoTransaction } from "./TransactionController.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const settleAddedToFeePurchases = async ({ ownerId, studentId, month, year, studentFeeId, stationeryAmount }) => {
  const normalizedStationeryAmount = Number(stationeryAmount || 0);

  if (normalizedStationeryAmount <= 0) return;

  await StudentPurchase.updateMany(
    {
      ownerId,
      studentId,
      paymentStatus: "ADDED TO FEE",
      $or: [
        { addedToFeeSettled: false },
        { linkedStudentFeeId: studentFeeId },
      ],
    },
    {
      $set: {
        addedToFeeSettled: true,
        linkedFeeMonth: month,
        linkedFeeYear: Number(year),
        linkedStudentFeeId: studentFeeId,
      },
    }
  );
};

export const setClassFee = async (req, res) => {
  try {
    const { classId, amount, year } = req.body;
    const ownerId = getOwnerId(req.user);
    const normalizedYear = Number(year);
    const normalizedAmount = Number(amount);

    if (!ownerId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!classId) {
      return res.status(400).json({ message: "Class is required" });
    }

    if (!Number.isFinite(normalizedYear)) {
      return res.status(400).json({ message: "Valid year is required" });
    }

    if (!Number.isFinite(normalizedAmount) || normalizedAmount < 0) {
      return res.status(400).json({ message: "Valid fee amount is required" });
    }

    const fee = await ClassFee.findOneAndUpdate(
      { ownerId, classId },
      {
        $set: {
          ownerId,
          classId,
          year: normalizedYear,
          [`fees.${normalizedYear}`]: normalizedAmount,
        },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json(fee);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server Error", error: err.message });
  }
};

export const getClassFee = async (req, res) => {
  const { classId } = req.params;
  const filter = buildOwnerFilter(req.user, { classId });

  const fee = await ClassFee.findOne(filter);
  res.json(fee || { classId, fees: {} });
};

export const addStudentFee = async (req, res) => {
  try {
    const ownerId = getOwnerId(req.user);
    const {
      studentId,
      classId,
      month,
      year,
      status,
      amount,
      discount,
      stationeryAmount,
      fine,
      paidDate,
    } = req.body;

    const isPaid = String(status || "").toLowerCase() === "paid";
    const payableAmount = Number(amount || 0) + Number(fine || 0);
    const student = await Student.findOne({ _id: studentId, ownerId }).select("studentName");
    const studentName = student?.studentName || "Student";

    if (!studentId || !month || !Number.isFinite(Number(year))) {
      return res.status(400).json({ message: "studentId, month and valid year are required" });
    }

    const existing = await StudentFee.findOne({
      ownerId,
      studentId,
      month,
      year,
    });

    if (existing) {
      existing.classId = classId;
      existing.status = status;
      existing.amount = amount;
      existing.discount = discount || 0;
      existing.stationeryAmount = stationeryAmount || 0;
      existing.fine = fine || 0;
      existing.paidDate = paidDate;
      await existing.save();

      await settleAddedToFeePurchases({
        ownerId,
        studentId,
        month,
        year,
        studentFeeId: existing._id,
        stationeryAmount,
      });

      if (isPaid) {
        await createAutoTransaction({
          type: "income",
          category: "student_fee",
          amount: payableAmount,
          description: `Fee - ${studentName} - ${month}/${year}`,
          referenceId: existing._id,
          referenceModel: "StudentFee",
          createdBy: req.user?._id,
          ownerId,
          date: paidDate ? new Date(paidDate) : new Date(),
        });
      }

      return res.json(existing);
    }

    const created = await StudentFee.create({ ...req.body, ownerId });

    await settleAddedToFeePurchases({
      ownerId,
      studentId,
      month,
      year,
      studentFeeId: created._id,
      stationeryAmount,
    });

    if (isPaid) {
      await createAutoTransaction({
        type: "income",
        category: "student_fee",
        amount: payableAmount,
        description: `Fee - ${studentName} - ${month}/${year}`,
        referenceId: created._id,
        referenceModel: "StudentFee",
        createdBy: req.user?._id,
        ownerId,
        date: paidDate ? new Date(paidDate) : new Date(),
      });
    }

    res.status(201).json(created);
  } catch (err) {
    console.error("Create Fee error", err);
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Fee record for this student and month already exists" });
    }
    res.status(500).json({ message: err.message });
  }
};

export const updateStudentFee = async (req, res) => {
  try {
    const ownerId = getOwnerId(req.user);
    const { status, amount, month, year, studentId, paidDate, fine, stationeryAmount } = req.body;
    const isPaid = String(status || "").toLowerCase() === "paid";
    const payableAmount = Number(amount || 0) + Number(fine || 0);

    const existing = await StudentFee.findOne(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!existing) {
      return res.status(404).json({ message: "Fee record not found" });
    }

    const updated = await StudentFee.findOneAndUpdate(
      buildOwnerFilter(req.user, { _id: req.params.id }),
      {
        ...req.body,
        discount: req.body.discount || 0,
        stationeryAmount: req.body.stationeryAmount || 0,
        fine: req.body.fine || 0,
      },
      { new: true }
    );

    await settleAddedToFeePurchases({
      ownerId,
      studentId,
      month,
      year,
      studentFeeId: updated._id,
      stationeryAmount,
    });

    if (isPaid) {
      const student = await Student.findOne({ _id: studentId, ownerId }).select("studentName");
      const studentName = student?.studentName || "Student";

      await createAutoTransaction({
        type: "income",
        category: "student_fee",
        amount: payableAmount,
        description: `Fee - ${studentName} - ${month}/${year}`,
        referenceId: updated._id,
        referenceModel: "StudentFee",
        createdBy: req.user?._id,
        ownerId,
        date: paidDate ? new Date(paidDate) : new Date(),
      });
    }

    res.status(200).json(updated);
  } catch (err) {
    console.error("Update fee error:", err);
    res.status(500).json({ message: "Failed to update fee" });
  }
};

export const getStudentFeesByClass = async (req, res) => {
  const { classId } = req.params;
  const { month, year } = req.query;
  const filter = buildOwnerFilter(req.user, { classId });

  if (month) filter.month = month;
  if (year) filter.year = Number(year);

  const data = await StudentFee.find(filter);
  res.json(data);
};

export const getStudentFees = async (req, res) => {
  try {
    const { month, year } = req.query;
    const filter = buildOwnerFilter(req.user);

    if (month) filter.month = month;
    if (year) filter.year = Number(year);

    const data = await StudentFee.find(filter);
    res.json(data);
  } catch (err) {
    console.error("Get student fees error:", err);
    res.status(500).json({ message: "Failed to fetch student fees" });
  }
};
