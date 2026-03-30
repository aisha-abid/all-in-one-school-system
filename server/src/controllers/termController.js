import Term from "../models/Term.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTH_LOOKUP = new Map(MONTH_NAMES.map((m) => [m.toLowerCase(), m]));

const normalize = (value) => String(value || "").trim();

const getMonthsBetween = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return [];

  const months = [];
  const current = new Date(start.getFullYear(), start.getMonth(), 1);
  const last = new Date(end.getFullYear(), end.getMonth(), 1);

  while (current <= last) {
    months.push(MONTH_NAMES[current.getMonth()]);
    current.setMonth(current.getMonth() + 1);
  }
  return months;
};

const datesOverlap = (aStart, aEnd, bStart, bEnd) => {
  return new Date(aStart) <= new Date(bEnd) && new Date(aEnd) >= new Date(bStart);
};

const basicValidationError = ({ name, startDate, endDate, exam, status }) => {
  if (!name || !startDate || !endDate || !exam || !status) {
    return "name, startDate, endDate, exam and status are required";
  }
  const s = new Date(startDate);
  const e = new Date(endDate);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return "Invalid startDate or endDate";
  }
  if (s > e) {
    return "endDate must be on or after startDate";
  }
  return null;
};

const normalizeMonths = (months) => {
  if (!Array.isArray(months)) return { months: [], invalidMonths: [] };

  const invalidMonths = [];
  const validMonths = [];

  for (const month of months) {
    const key = normalize(month).toLowerCase();
    if (!key) continue;

    const canonical = MONTH_LOOKUP.get(key);
    if (!canonical) {
      invalidMonths.push(month);
      continue;
    }
    validMonths.push(canonical);
  }

  return { months: [...new Set(validMonths)], invalidMonths };
};

const checkConflicts = async ({ id = null, ownerId, name, startDate, endDate }) => {
  const query = { ownerId, ...(id ? { _id: { $ne: id } } : {}) };
  const existing = await Term.find(query);

  const duplicateName = existing.find(
    (t) => normalize(t.name).toLowerCase() === normalize(name).toLowerCase()
  );
  if (duplicateName) return "Term name already exists";

  const overlap = existing.find((t) => datesOverlap(startDate, endDate, t.startDate, t.endDate));
  if (overlap) return `Selected dates overlap with ${overlap.name}`;

  return null;
};

const hasAnotherActiveTerm = async ({ id = null, ownerId, status }) => {
  if (normalize(status).toLowerCase() !== "active") return false;

  const existingActive = await Term.findOne({
    ownerId,
    status: "Active",
    ...(id ? { _id: { $ne: id } } : {}),
  }).select("name");

  return existingActive;
};

// CREATE
export const addTerm = async (req, res) => {
  try {
    const { months, invalidMonths } = normalizeMonths(req.body.months);

    if (invalidMonths.length > 0) {
      return res.status(400).json({
        message: `Invalid months: ${invalidMonths.join(", ")}`,
      });
    }

    const payload = {
      ownerId: getOwnerId(req.user),
      name: normalize(req.body.name),
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      exam: normalize(req.body.exam),
      status: normalize(req.body.status),
      months,
    };

    const validationError = basicValidationError(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const conflictError = await checkConflicts(payload);
    if (conflictError) {
      return res.status(400).json({ message: conflictError });
    }

    const activeConflict = await hasAnotherActiveTerm({
      ownerId: payload.ownerId,
      status: payload.status,
    });
    if (activeConflict) {
      return res.status(400).json({
        message: `Only one active term is allowed at a time. ${activeConflict.name} is already active.`,
      });
    }

    const monthsInRange = getMonthsBetween(payload.startDate, payload.endDate);
    if (payload.months.length === 0) {
      payload.months = monthsInRange;
    }

    const outOfRange = payload.months.filter((month) => !monthsInRange.includes(month));
    if (outOfRange.length > 0) {
      return res.status(400).json({
        message: `Months out of date range: ${outOfRange.join(", ")}`,
      });
    }

    const term = await Term.create(payload);
    res.status(201).json(term);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Term name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

// READ
export const getTerms = async (req, res) => {
  try {
    const terms = await Term.find(buildOwnerFilter(req.user)).sort({ startDate: 1 });
    res.json(terms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
export const updateTerm = async (req, res) => {
  try {
    const existing = await Term.findOne(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!existing) {
      return res.status(404).json({ message: "Term not found" });
    }

    const { months, invalidMonths } = normalizeMonths(req.body.months);
    if (invalidMonths.length > 0) {
      return res.status(400).json({
        message: `Invalid months: ${invalidMonths.join(", ")}`,
      });
    }

    const payload = {
      name: normalize(req.body.name ?? existing.name),
      startDate: req.body.startDate ?? existing.startDate,
      endDate: req.body.endDate ?? existing.endDate,
      exam: normalize(req.body.exam ?? existing.exam),
      status: normalize(req.body.status ?? existing.status),
      months: Array.isArray(req.body.months)
        ? months
        : existing.months,
    };

    const validationError = basicValidationError(payload);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const conflictError = await checkConflicts({ id: req.params.id, ownerId: existing.ownerId, ...payload });
    if (conflictError) {
      return res.status(400).json({ message: conflictError });
    }

    const activeConflict = await hasAnotherActiveTerm({
      id: req.params.id,
      ownerId: existing.ownerId,
      status: payload.status,
    });
    if (activeConflict) {
      return res.status(400).json({
        message: `Only one active term is allowed at a time. ${activeConflict.name} is already active.`,
      });
    }

    const monthsInRange = getMonthsBetween(payload.startDate, payload.endDate);
    if (!payload.months || payload.months.length === 0) {
      payload.months = monthsInRange;
    }

    const outOfRange = payload.months.filter((month) => !monthsInRange.includes(month));
    if (outOfRange.length > 0) {
      return res.status(400).json({
        message: `Months out of date range: ${outOfRange.join(", ")}`,
      });
    }

    const term = await Term.findOneAndUpdate(buildOwnerFilter(req.user, { _id: req.params.id }), payload, {
      new: true,
      runValidators: true,
    });
    res.json(term);
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ message: "Term name already exists" });
    }
    res.status(500).json({ message: error.message });
  }
};

// DELETE
export const deleteTerm = async (req, res) => {
  try {
    const deleted = await Term.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!deleted) {
      return res.status(404).json({ message: "Term not found" });
    }
    res.json({ message: "Term deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
