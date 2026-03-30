import Attendance from "../models/Attendance.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

/* ================= MARK ATTENDANCE ================= */
export const markAttendance = async (req, res) => {
  try {
    const { studentId, classId, date, status,reason } = req.body;
    const ownerId = getOwnerId(req.user);

    if (!studentId || !classId || !date || !status) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existing = await Attendance.findOne({ ownerId, student: studentId, date });

    if (existing) {
      existing.status = status;
      existing.reason=reason || "";
      await existing.save();
      return res.json(existing);
    }

    const attendance = await Attendance.create({
      ownerId,
      student: studentId,
      class: classId,
      date,
      status,
      reason:reason || "",
    });

    await attendance.populate("student");
    res.status(201).json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= BULK MARK ================= */
export const bulkMarkAttendance = async (req, res) => {
  try {
    const { classId, date, records } = req.body;
    const ownerId = getOwnerId(req.user);

    if (!classId || !date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    await Attendance.bulkWrite(
      records.map((r) => ({
        updateOne: {
          filter: { ownerId, student: r.student, date },
          update: { $set: { ownerId, status: r.status, class: classId,reason:r.reason||"" } },
          upsert: true,
        },
      }))
    );

    const data = await Attendance.find({ ownerId, class: classId, date });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= GET BY DATE ================= */
export const getAttendanceByDate = async (req, res) => {
  try {
    const { date, classId } = req.query;

    if (!date) return res.status(400).json({ message: "date required" });

    const filter = buildOwnerFilter(req.user, { date });
    if (classId) filter.class = classId;

    const data = await Attendance.find(filter)
      .populate("student")
      .populate("class");

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= HELPER — summary banao per student ================= */
// records = raw attendance array
// returns array of { student, present, absent, leave, late, total, percentage, isLow }
const buildSummary = (records) => {
  const map = new Map();

  for (const r of records) {
    // student populate ho sakta hai ya sirf ID
    const studentId = r.student?._id
      ? String(r.student._id)
      : String(r.student);

    const studentName = r.student?.studentName || r.student?.name || "Unknown";
    const rollNo      = r.student?.rollNo      || r.student?.rollNumber || "";

    if (!map.has(studentId)) {
      map.set(studentId, {
        studentId,
        studentName,
        rollNo,
        present: 0,
        absent:  0,
        leave:   0,
        late:    0,
        total:   0,
      });
    }

    const s = map.get(studentId);
    s.total += 1;

    const status = (r.status || "").toLowerCase();
    if (status === "present") s.present += 1;
    else if (status === "absent")  s.absent  += 1;
    else if (status === "leave")   s.leave   += 1;
    else if (status === "late")    s.late    += 1;
  }

  return Array.from(map.values()).map((s) => ({
    ...s,
    percentage: s.total > 0
      ? Math.round(((s.present + s.late) / s.total) * 100)
      : 0,
    isLow: s.total > 0
      ? Math.round(((s.present + s.late) / s.total) * 100) < 75
      : false,
  }));
};

export const getStudentLeaves = async (req, res) => {
  try {

    const { classId, date, search } = req.query;

    const filter = buildOwnerFilter(req.user, { status: { $regex: /^leave$/i } });

    if (classId) filter.class = classId;
    if (date) filter.date = date;

   const leaves = await Attendance
  .find(filter)
  .populate({
    path: "student",
    select: "studentName rollNumber studentClass",
    populate: {
      path: "studentClass",
      select: "name"
    }
  });

    res.json(leaves);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



/* ================= MONTHLY REPORT ================= */
// GET /attendance/monthly?classId=...&month=03&year=2025
export const getMonthlyReport = async (req, res) => {
  try {
    const { month, year, classId } = req.query;

    if (!month || !year || !classId) {
      return res.status(400).json({ message: "month, year, classId required" });
    }

    // Zero-pad month: "3" → "03"
    const m = String(month).padStart(2, "0");

    const records = await Attendance.find(buildOwnerFilter(req.user, {
      class: classId,
      date:  { $regex: `^${year}-${m}` },
    })).populate("student");

    const summary    = buildSummary(records);
    const totalDays  = new Set(records.map((r) => r.date)).size;
    const lowCount   = summary.filter((s) => s.isLow).length;

    res.json({
      month,
      year,
      classId,
      totalDays,
      totalStudents: summary.length,
      lowAttendanceCount: lowCount,
      students: summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= YEARLY REPORT ================= */
// GET /attendance/yearly?classId=...&year=2025
export const getYearlyReport = async (req, res) => {
  try {
    const { year, classId } = req.query;

    if (!year || !classId) {
      return res.status(400).json({ message: "year, classId required" });
    }

    const records = await Attendance.find(buildOwnerFilter(req.user, {
      class: classId,
      date:  { $regex: `^${year}-` },
    })).populate("student");

    const summary   = buildSummary(records);
    const totalDays = new Set(records.map((r) => r.date)).size;
    const lowCount  = summary.filter((s) => s.isLow).length;

    res.json({
      year,
      classId,
      totalDays,
      totalStudents: summary.length,
      lowAttendanceCount: lowCount,
      students: summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= TERM-WISE REPORT ================= */
// GET /attendance/term?classId=...&term=1&year=2025
// term=1 → Jan-Jun, term=2 → Jul-Dec
export const getTermReport = async (req, res) => {
  try {
    const { term, year, classId } = req.query;

    if (!term || !year || !classId) {
      return res.status(400).json({ message: "term, year, classId required" });
    }

    // Term 1: months 01-06, Term 2: months 07-12
    const months =
      String(term) === "1"
        ? ["01", "02", "03", "04", "05", "06"]
        : ["07", "08", "09", "10", "11", "12"];

    // Fetch all months in term
    const monthRegexes = months.map((m) => new RegExp(`^${year}-${m}`));

    const records = await Attendance.find(buildOwnerFilter(req.user, {
      class: classId,
      $or:   monthRegexes.map((r) => ({ date: { $regex: r } })),
    })).populate("student");

    const summary   = buildSummary(records);
    const totalDays = new Set(records.map((r) => r.date)).size;
    const lowCount  = summary.filter((s) => s.isLow).length;

    const termLabel =
      String(term) === "1" ? "Term 1 (Jan - Jun)" : "Term 2 (Jul - Dec)";

    res.json({
      term: termLabel,
      year,
      classId,
      totalDays,
      totalStudents: summary.length,
      lowAttendanceCount: lowCount,
      students: summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
