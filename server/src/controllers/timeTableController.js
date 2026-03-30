import TimeTable from "../models/TimeTable.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const normalize = (value) => String(value || "").trim();

const validateBasics = ({
  className,
  subjectName,
  teacherName,
  day,
  startTime,
  endTime,
  periodNumber,
  room,
}) => {
  if (!className || !subjectName || !teacherName || !day || !startTime || !endTime || !periodNumber || !room) {
    return "All fields are required";
  }
  if (Number(periodNumber) < 1) {
    return "Period must be 1 or greater";
  }
  if (startTime >= endTime) {
    return "End time must be after start time";
  }
  return null;
};

const checkConflicts = async ({
  id = null,
  ownerId,
  className,
  subjectName,
  teacherName,
  day,
  startTime,
  endTime,
  periodNumber,
}) => {
  const notCurrent = id ? { _id: { $ne: id } } : {};

  const classTimeConflict = await TimeTable.findOne({
    ownerId,
    ...notCurrent,
    className,
    day,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  });
  if (classTimeConflict) {
    return "This class already has a period in this time duration";
  }

  const teacherTimeConflict = await TimeTable.findOne({
    ownerId,
    ...notCurrent,
    teacherName,
    day,
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  });
  if (teacherTimeConflict) {
    return "Teacher already assigned at this time";
  }

  const periodConflict = await TimeTable.findOne({
    ownerId,
    ...notCurrent,
    className,
    day,
    periodNumber,
  });
  if (periodConflict) {
    return `Period ${periodNumber} already exists for this class on ${day}`;
  }

  const subjectDayConflict = await TimeTable.findOne({
    ownerId,
    ...notCurrent,
    className,
    day,
    subjectName,
  });
  if (subjectDayConflict) {
    return "This subject is already added for this class on the selected day";
  }

  return null;
};

// ADD
export const addTimeTable = async (req, res) => {
  try {
    const payload = {
      ...req.body,
      ownerId: getOwnerId(req.user),
      className: normalize(req.body.className),
      subjectName: normalize(req.body.subjectName),
      teacherName: normalize(req.body.teacherName),
      day: normalize(req.body.day),
      room: normalize(req.body.room),
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      periodNumber: Number(req.body.periodNumber),
    };

    const basicError = validateBasics(payload);
    if (basicError) {
      return res.status(400).json({ message: basicError });
    }

    const conflictError = await checkConflicts(payload);
    if (conflictError) {
      return res.status(400).json({ message: conflictError });
    }

    const timetable = await TimeTable.create(payload);
    res.status(201).json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET (with filters)
export const getTimeTables = async (req, res) => {
  try {
    const { className, day } = req.query;

    const filter = buildOwnerFilter(req.user);
    if (className) filter.className = className;
    if (day) filter.day = day;

    const data = await TimeTable.find(filter).sort({ periodNumber: 1 });
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE
export const updateTimeTable = async (req, res) => {
  try {
    const existing = await TimeTable.findOne(buildOwnerFilter(req.user, { _id: req.params.id }));
    if (!existing) {
      return res.status(404).json({ message: "Timetable entry not found" });
    }

    const payload = {
      className: normalize(req.body.className ?? existing.className),
      subjectName: normalize(req.body.subjectName ?? existing.subjectName),
      teacherName: normalize(req.body.teacherName ?? existing.teacherName),
      day: normalize(req.body.day ?? existing.day),
      startTime: req.body.startTime ?? existing.startTime,
      endTime: req.body.endTime ?? existing.endTime,
      periodNumber: Number(req.body.periodNumber ?? existing.periodNumber),
      room: normalize(req.body.room ?? existing.room),
    };

    const basicError = validateBasics(payload);
    if (basicError) {
      return res.status(400).json({ message: basicError });
    }

    const conflictError = await checkConflicts({ id: req.params.id, ownerId: existing.ownerId, ...payload });
    if (conflictError) {
      return res.status(400).json({ message: conflictError });
    }

    const updated = await TimeTable.findOneAndUpdate(
      buildOwnerFilter(req.user, { _id: req.params.id }),
      { ...req.body, ...payload },
      { new: true }
    );

    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE
export const deleteTimeTable = async (req, res) => {
  try {
    await TimeTable.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
