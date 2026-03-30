import TeacherAttendance from "../models/TeacherAttendance.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

/* ================= MARK ================= */
export const markTeacherAttendance = async (req, res) => {
  try {
    const { teacherId, date, status, reason } = req.body;
    const ownerId = getOwnerId(req.user);

    if (!teacherId || !date || !status) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const existing = await TeacherAttendance.findOne({ ownerId, teacher: teacherId, date });

    if (existing) {
      existing.status = status;
      existing.reason = reason || "";
      await existing.save();
      return res.json(existing);
    }

    const attendance = await TeacherAttendance.create({
      ownerId,
      teacher: teacherId,
      date,
      status,
      reason: reason || "",
    });
    await attendance.populate("teacher");
    res.status(201).json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= BULK ================= */
export const bulkMarkTeacherAttendance = async (req, res) => {
  try {
    const { date, records } = req.body;
    const ownerId = getOwnerId(req.user);

    if (!date || !Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    await TeacherAttendance.bulkWrite(
      records.map((r) => ({
        updateOne: {
          filter: { ownerId, teacher: r.teacher, date },
          update: { $set: { ownerId, status: r.status, reason: r.reason || "" } },
          upsert: true,
        },
      }))
    );

    const data = await TeacherAttendance.find({ ownerId, date }).populate("teacher");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= GET BY DATE ================= */
export const getTeacherAttendanceByDate = async (req, res) => {
  try {
    const { date } = req.query;
    if (!date) return res.status(400).json({ message: "date required" });

    const data = await TeacherAttendance.find(buildOwnerFilter(req.user, { date })).populate("teacher");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= HELPER — summary per teacher ================= */
const buildTeacherSummary = (records) => {
  const map = new Map();

  for (const r of records) {
    const teacherId   = r.teacher?._id ? String(r.teacher._id) : String(r.teacher);
    const teacherName = r.teacher?.teacherName || r.teacher?.name || "Unknown";
    const designation = r.teacher?.designation || "";

    if (!map.has(teacherId)) {
      map.set(teacherId, {
        teacherId,
        teacherName,
        designation,
        present: 0,
        absent:  0,
        leave:   0,
        total:   0,
      });
    }

    const s = map.get(teacherId);
    s.total += 1;

    const status = (r.status || "").toLowerCase();
    if (status === "present")     s.present += 1;
    else if (status === "absent") s.absent  += 1;
    else if (status === "leave")  s.leave   += 1;
  }

  return Array.from(map.values()).map((s) => ({
    ...s,
    percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0,
    isLow:      s.total > 0 ? Math.round((s.present / s.total) * 100) < 75 : false,
  }));
};



/* ================= MONTHLY REPORT ================= */
export const getTeacherMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;

    if (!month || !year) {
      return res.status(400).json({ message: "month aur year required hain" });
    }

    const m = String(month).padStart(2, "0");

    const records = await TeacherAttendance.find(buildOwnerFilter(req.user, {
      date: { $regex: `^${year}-${m}` },
    })).populate("teacher");

    const summary   = buildTeacherSummary(records);
    const totalDays = new Set(records.map((r) => r.date)).size;

    res.json({
      month,
      year,
      totalDays,
      totalTeachers:      summary.length,
      lowAttendanceCount: summary.filter((s) => s.isLow).length,
      teachers:           summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= YEARLY REPORT ================= */
export const getTeacherYearlyReport = async (req, res) => {
  try {
    const { year } = req.query;

    if (!year) return res.status(400).json({ message: "year required hai" });

    const records = await TeacherAttendance.find(buildOwnerFilter(req.user, {
      date: { $regex: `^${year}-` },
    })).populate("teacher");

    const summary   = buildTeacherSummary(records);
    const totalDays = new Set(records.map((r) => r.date)).size;

    res.json({
      year,
      totalDays,
      totalTeachers:      summary.length,
      lowAttendanceCount: summary.filter((s) => s.isLow).length,
      teachers:           summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ================= TERM REPORT ================= */
export const getTeacherTermReport = async (req, res) => {
  try {
    const { term, year } = req.query;

    if (!term || !year) {
      return res.status(400).json({ message: "term aur year required hain" });
    }

    const months =
      String(term) === "1"
        ? ["01", "02", "03", "04", "05", "06"]
        : ["07", "08", "09", "10", "11", "12"];

    const records = await TeacherAttendance.find(buildOwnerFilter(req.user, {
      $or: months.map((m) => ({ date: { $regex: `^${year}-${m}` } })),
    })).populate("teacher");

    const summary   = buildTeacherSummary(records);
    const totalDays = new Set(records.map((r) => r.date)).size;
    const termLabel = String(term) === "1" ? "Term 1 (Jan - Jun)" : "Term 2 (Jul - Dec)";

    res.json({
      term: termLabel,
      year,
      totalDays,
      totalTeachers:      summary.length,
      lowAttendanceCount: summary.filter((s) => s.isLow).length,
      teachers:           summary,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};



// Get Teacher Leave
export const getTeacherLeaves = async (req, res) => {
  try {
    const { date } = req.query;

    const filter = buildOwnerFilter(req.user, { status: { $regex: /^leave$/i } });
    if (date) filter.date = date;

    const leaves = await TeacherAttendance
      .find(filter)
      .populate("teacher", "teacherName mobileNumber");

    res.json(leaves);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }

};
