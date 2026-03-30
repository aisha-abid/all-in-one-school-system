import Student from "../models/Student.js";
import Attendance from "../models/Attendance.js";
import StudentFee from "../models/StudentFee.js";
import Assessment from "../models/Assessment.js";
import { StudentPurchase } from "../models/Stock.js";
import Class from "../models/Class.js";
import Subject from "../models/Subject.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

const today = () => new Date().toISOString().split("T")[0];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const sanitizeFeeProfile = (feeProfile = {}) => {
  const feeYear = Number(feeProfile?.feeYear);
  const classFee = Number(feeProfile?.classFee);
  const discount = Number(feeProfile?.discount);
  const normalizedClassFee = Number.isFinite(classFee) && classFee >= 0 ? classFee : 0;
  const normalizedDiscount = Number.isFinite(discount) && discount >= 0 ? discount : 0;

  return {
    feeYear: Number.isFinite(feeYear) ? feeYear : null,
    classFee: normalizedClassFee,
    discount: normalizedDiscount,
    finalFee: Math.max(0, normalizedClassFee - normalizedDiscount),
  };
};

const buildStudentIdentifier = async (ownerId) => {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = `STD-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    const exists = await Student.exists({ ownerId, studentId: candidate });
    if (!exists) return candidate;
  }
  throw new Error("Unable to generate unique student ID");
};

const toPlainStudent = (student) =>
  typeof student?.toObject === "function"
    ? student.toObject({ flattenMaps: true })
    : student;

const getMonthIndex = (month) => MONTH_NAMES.findIndex((item) => item.toLowerCase() === String(month || "").toLowerCase());

const compareFeeRecords = (a, b) => {
  const yearDiff = Number(a?.year || 0) - Number(b?.year || 0);
  if (yearDiff !== 0) return yearDiff;

  const monthDiff = getMonthIndex(a?.month) - getMonthIndex(b?.month);
  if (monthDiff !== 0) return monthDiff;

  return new Date(a?.createdAt || 0) - new Date(b?.createdAt || 0);
};

const buildAttendanceSummary = (records = []) => {
  const summary = {
    totalDays: records.length,
    present: 0,
    absent: 0,
    leave: 0,
    late: 0,
    missedDays: 0,
    percentage: 0,
  };

  records.forEach((record) => {
    const status = String(record.status || "").toLowerCase();
    if (status === "present") summary.present += 1;
    if (status === "absent") summary.absent += 1;
    if (status === "leave") summary.leave += 1;
    if (status === "late") summary.late += 1;
  });

  summary.missedDays = summary.absent + summary.leave;

  if (summary.totalDays > 0) {
    summary.percentage = Math.round(((summary.present + summary.late) / summary.totalDays) * 100);
  }

  return summary;
};

const buildFeeSummary = (records = []) => {
  const sortedRecords = [...records].sort((a, b) => compareFeeRecords(b, a));
  const latestRecord = sortedRecords[0] || null;
  const paidRecords = records.filter((record) => record.status === "paid");
  const unpaidRecords = records.filter((record) => record.status !== "paid");
  const now = new Date();
  const currentMonth = MONTH_NAMES[now.getMonth()];
  const currentYear = now.getFullYear();

  const currentMonthRecord =
    sortedRecords.find(
      (record) =>
        String(record.month || "").toLowerCase() === currentMonth.toLowerCase() &&
        Number(record.year) === currentYear
    ) || null;

  const previousRecords = sortedRecords.filter((record) => {
    const recordYear = Number(record.year || 0);
    const recordMonthIndex = getMonthIndex(record.month);
    if (recordMonthIndex < 0) return false;
    if (recordYear < currentYear) return true;
    return recordYear === currentYear && recordMonthIndex < now.getMonth();
  });

  const lastPaidRecord =
    [...paidRecords].sort((a, b) => compareFeeRecords(b, a))[0] || null;

  return {
    totalRecords: records.length,
    paidRecords: paidRecords.length,
    unpaidRecords: unpaidRecords.length,
    totalPaidAmount: paidRecords.reduce((sum, record) => sum + Number(record.amount || 0) + Number(record.fine || 0), 0),
    totalUnpaidAmount: unpaidRecords.reduce((sum, record) => sum + Number(record.amount || 0) + Number(record.fine || 0), 0),
    totalDiscount: records.reduce((sum, record) => sum + Number(record.discount || 0), 0),
    totalFine: records.reduce((sum, record) => sum + Number(record.fine || 0), 0),
    latestStatus: latestRecord?.status || "no-record",
    latestAmount: Number(latestRecord?.amount || 0) + Number(latestRecord?.fine || 0),
    latestMonth: latestRecord?.month || "",
    latestYear: latestRecord?.year || "",
    currentMonth,
    currentYear,
    currentMonthStatus: currentMonthRecord?.status || "not-generated",
    currentMonthAmount: Number(currentMonthRecord?.amount || 0) + Number(currentMonthRecord?.fine || 0),
    isCurrentMonthClear: currentMonthRecord?.status === "paid",
    previousMonthsTotal: previousRecords.length,
    previousMonthsPaid: previousRecords.filter((record) => record.status === "paid").length,
    previousMonthsUnpaid: previousRecords.filter((record) => record.status !== "paid").length,
    allPreviousMonthsClear: previousRecords.every((record) => record.status === "paid"),
    lastPaidMonth: lastPaidRecord?.month || "",
    lastPaidYear: lastPaidRecord?.year || "",
  };
};

const buildFeeHistory = (records = []) =>
  [...records]
    .sort((a, b) => compareFeeRecords(b, a))
    .map((record) => ({
      id: String(record._id),
      month: record.month || "",
      year: Number(record.year || 0),
      status: record.status || "unpaid",
      amount: Number(record.amount || 0),
      fine: Number(record.fine || 0),
      discount: Number(record.discount || 0),
      stationeryAmount: Number(record.stationeryAmount || 0),
      totalWithFine: Number(record.amount || 0) + Number(record.fine || 0),
      paidDate: record.paidDate || "",
    }));

const buildStationerySummary = (records = []) => {
  const latestRecord = [...records].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null;

  return {
    totalPurchases: records.length,
    paidPurchases: records.filter((record) => record.paymentStatus === "PAID").length,
    pendingPurchases: records.filter((record) => record.paymentStatus === "PENDING").length,
    addedToFeePurchases: records.filter((record) => record.paymentStatus === "ADDED TO FEE").length,
    totalSpent: records.reduce((sum, record) => sum + Number(record.totalAmount || 0), 0),
    totalItems: records.reduce(
      (sum, record) =>
        sum +
        (Array.isArray(record.items)
          ? record.items.reduce((itemSum, item) => itemSum + Number(item.qty || 0), 0)
          : 0),
      0
    ),
    latestPurchaseDate: latestRecord?.date || "",
  };
};

const buildStationeryHistory = (records = [], feeRecords = []) => {
  const feeMap = new Map(feeRecords.map((record) => [String(record._id), record]));

  return [...records]
    .sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0))
    .map((record) => {
      const linkedFee = record.linkedStudentFeeId ? feeMap.get(String(record.linkedStudentFeeId)) : null;

      return {
        id: String(record._id),
        date: record.date || "",
        paymentStatus: record.paymentStatus || "",
        totalAmount: Number(record.totalAmount || 0),
        items: Array.isArray(record.items)
          ? record.items.map((item) => ({
              itemName: item.itemName || "",
              qty: Number(item.qty || 0),
              price: Number(item.price || 0),
            }))
          : [],
        addedToFeeSettled: Boolean(record.addedToFeeSettled),
        recoveredInFeeMonth: record.linkedFeeMonth || "",
        recoveredInFeeYear: record.linkedFeeYear || "",
        feePaidDate: linkedFee?.paidDate || "",
        feeStatus: linkedFee?.status || "",
      };
    });
};

const buildAcademicReport = ({
  student,
  assessments = [],
  attendanceRecords = [],
  subjectTeacherMap = new Map(),
}) => {
  const rawMarks =
    student?.marks instanceof Map
      ? Object.fromEntries(student.marks.entries())
      : { ...(student?.marks || {}) };

  const marksMap = new Map(
    Object.entries(rawMarks)
      .map(([assessmentId, value]) => [String(assessmentId), Number(value)])
      .filter(([, value]) => Number.isFinite(value))
  );

  const attendanceMap = new Map(
    attendanceRecords.map((record) => [String(record.date), String(record.status || "")])
  );

  return [...assessments]
    .filter((assessment) => String(assessment.status || "").toLowerCase() === "completed")
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    .map((assessment) => {
      const attendanceStatus = attendanceMap.get(String(assessment.date)) || "Not Marked";
      const obtainedMarks = marksMap.has(String(assessment._id)) ? marksMap.get(String(assessment._id)) : null;
      const studentWasAbsent = attendanceStatus === "Absent" || attendanceStatus === "Leave";
      const subjectTeacherKey = `${String(assessment.classId)}::${String(assessment.subject || "").toLowerCase()}`;

      return {
        assessmentId: String(assessment._id),
        subject: assessment.subject || "",
        type: assessment.type || "",
        term: assessment.term || "",
        month: assessment.month || "",
        date: assessment.date || "",
        totalMarks: Number(assessment.marks || 0),
        obtainedMarks,
        teacherName: subjectTeacherMap.get(subjectTeacherKey) || "Not Assigned",
        attendanceStatus,
        studentWasAbsent,
        absentRemark: studentWasAbsent ? "Student was absent on test day" : "",
      };
    });
};

const buildAcademicSummary = (student, assessments = [], attendanceRecords = []) => {
  const rawMarks =
    student?.marks instanceof Map
      ? Object.fromEntries(student.marks.entries())
      : { ...(student?.marks || {}) };

  const marksEntries = Object.entries(rawMarks)
    .map(([assessmentId, value]) => [String(assessmentId), Number(value)])
    .filter(([, value]) => Number.isFinite(value));

  const totalMarks = marksEntries.reduce((sum, [, value]) => sum + value, 0);
  const assessmentMap = new Map(assessments.map((assessment) => [String(assessment._id), assessment]));
  const attendanceMap = new Map(
    attendanceRecords.map((record) => [String(record.date), String(record.status || "").toLowerCase()])
  );

  const matchedAssessments = marksEntries
    .map(([assessmentId, value]) => {
      const assessment = assessmentMap.get(String(assessmentId));
      if (!assessment) return null;
      return { assessment, obtained: value };
    })
    .filter(Boolean);

  const completedAssessments = assessments.filter(
    (assessment) => String(assessment.status || "").toLowerCase() === "completed"
  );
  const testsAbsent = completedAssessments.filter((assessment) => {
    const status = attendanceMap.get(String(assessment.date));
    return status === "absent" || status === "leave";
  }).length;

  const totalPossible = matchedAssessments.reduce(
    (sum, entry) => sum + Number(entry.assessment?.marks || 0),
    0
  );
  const totalObtained = matchedAssessments.reduce((sum, entry) => sum + Number(entry.obtained || 0), 0);
  const latestAssessment = [...matchedAssessments]
    .sort((a, b) => new Date(b.assessment?.date || 0) - new Date(a.assessment?.date || 0))[0] || null;

  return {
    testsTaken: marksEntries.length,
    testsAssigned: completedAssessments.length,
    testsMissed: Math.max(completedAssessments.length - matchedAssessments.length, 0),
    testsAbsent,
    averageMarks: marksEntries.length ? Number((totalMarks / marksEntries.length).toFixed(1)) : 0,
    highestMarks: marksEntries.length ? Math.max(...marksEntries.map(([, value]) => value)) : 0,
    totalObtained,
    totalPossible,
    averagePercentage:
      totalPossible > 0 ? Number(((totalObtained / totalPossible) * 100).toFixed(1)) : 0,
    latestTestDate: latestAssessment?.assessment?.date || "",
    latestTestSubject: latestAssessment?.assessment?.subject || "",
  };
};

const attachStudentSummaries = async (ownerId, students) => {
  const plainStudents = students.map(toPlainStudent);
  const studentIds = plainStudents.map((student) => student._id);
  const studentIdStrings = studentIds.map((id) => String(id));
  const classIds = [...new Set(plainStudents.map((student) => String(student.studentClass?._id || student.studentClass)).filter(Boolean))];
  const markAssessmentIds = [
    ...new Set(
      plainStudents.flatMap((student) =>
        Object.keys(student?.marks instanceof Map ? Object.fromEntries(student.marks.entries()) : student?.marks || {})
      )
    ),
  ];

  const [attendanceRecords, feeRecords, stationeryRecords, assessments, subjects] = await Promise.all([
    Attendance.find({ ownerId, student: { $in: studentIds } }).select("student status date").lean(),
    StudentFee.find({ ownerId, studentId: { $in: studentIdStrings } }).lean(),
    StudentPurchase.find({ ownerId, studentId: { $in: studentIds } }).lean(),
    Assessment.find({
      ownerId,
      $or: [
        { classId: { $in: classIds } },
        { _id: { $in: markAssessmentIds } },
      ],
    })
      .select("_id classId subject type term month date marks status")
      .lean(),
    Subject.find({ ownerId, classId: { $in: classIds } })
      .populate("teacher", "teacherName")
      .select("classId name teacher")
      .lean(),
  ]);

  const attendanceMap = new Map();
  attendanceRecords.forEach((record) => {
    const key = String(record.student);
    if (!attendanceMap.has(key)) attendanceMap.set(key, []);
    attendanceMap.get(key).push(record);
  });

  const feeMap = new Map();
  feeRecords.forEach((record) => {
    const key = String(record.studentId);
    if (!feeMap.has(key)) feeMap.set(key, []);
    feeMap.get(key).push(record);
  });

  const stationeryMap = new Map();
  stationeryRecords.forEach((record) => {
    const key = String(record.studentId);
    if (!stationeryMap.has(key)) stationeryMap.set(key, []);
    stationeryMap.get(key).push(record);
  });

  const assessmentMap = new Map();
  assessments.forEach((assessment) => {
    const key = String(assessment.classId);
    if (!assessmentMap.has(key)) assessmentMap.set(key, []);
    assessmentMap.get(key).push(assessment);
  });

  const subjectTeacherMap = new Map();
  subjects.forEach((subject) => {
    const key = `${String(subject.classId)}::${String(subject.name || "").toLowerCase()}`;
    subjectTeacherMap.set(key, subject.teacher?.teacherName || "Not Assigned");
  });

  return plainStudents.map((student) => ({
    ...(student.status === "withdrawn"
      ? {
          canPromote: false,
          canWithdraw: false,
        }
      : {
          canPromote: true,
          canWithdraw: true,
        }),
    ...student,
    profileSummary: {
      attendance: buildAttendanceSummary(attendanceMap.get(String(student._id)) || []),
      fees: buildFeeSummary(feeMap.get(String(student._id)) || []),
      stationery: buildStationerySummary(stationeryMap.get(String(student._id)) || []),
      academics: buildAcademicSummary(
        student,
        assessmentMap.get(String(student.studentClass?._id || student.studentClass)) || [],
        attendanceMap.get(String(student._id)) || []
      ),
    },
    feeHistory: buildFeeHistory(feeMap.get(String(student._id)) || []),
    stationeryHistory: buildStationeryHistory(
      stationeryMap.get(String(student._id)) || [],
      feeMap.get(String(student._id)) || []
    ),
    academicReport: buildAcademicReport({
      student,
      assessments: assessmentMap.get(String(student.studentClass?._id || student.studentClass)) || [],
      attendanceRecords: attendanceMap.get(String(student._id)) || [],
      subjectTeacherMap,
    }),
  }));
};

// Add Student
export const addStudent=async(req,res)=>{
    try{
        const{
            studentName,
            gender,
            admissionDate,
            studentClass,
            parentName,
            contact,
            email,
            address,
            feeProfile,
        }=req.body;

        if(!studentName || !studentClass || !contact || !parentName || !admissionDate || !gender){
            return res.status(400).json({message:"Required fields are missing"});
        }
        const ownerId = getOwnerId(req.user);
        // Class wise last roll
        const lastStudent=await Student
        .findOne({ ownerId, studentClass })
        .sort({rollNumber:-1});

        const rollNumber=lastStudent?lastStudent.rollNumber +1 :1;
        const studentId = await buildStudentIdentifier(ownerId);

        const student = await Student.create({
            ownerId,
            studentName,
            gender,
            admissionDate,
            studentClass,
            studentId,
            rollNumber,
            parentName,
            contact,
            email,
            address,
            feeProfile: sanitizeFeeProfile(feeProfile),
            status: "active"
        });
        await student.populate("studentClass", "name");
        const [enrichedStudent] = await attachStudentSummaries(ownerId, [student]);
        res.status(201).json(enrichedStudent);
    }catch(error){
        res.status(500).json({error:error.message})
    }
};

// Get All Students 
export const getAllStudents=async(req,res)=>{
    try{
        const ownerId = getOwnerId(req.user);
        const students=await Student.find(buildOwnerFilter(req.user))
        .populate("studentClass","name")
        .sort({
            rollNumber:1
        });
        const enrichedStudents = await attachStudentSummaries(ownerId, students);
        res.json(enrichedStudents);
    }catch(error){
        res.status(500).json({error:error.message});
    }
};

// Update Student 
export const updateStudent=async (req,res)=>{
    try{
        const {id}=req.params;
        const {
          studentName,
          gender,
          admissionDate,
          studentClass,
          parentName,
          contact,
          email,
          address,
          feeProfile,
          status,
          withdrawalDate,
          withdrawalReason,
        } = req.body;
        const ownerFilter = buildOwnerFilter(req.user);

        const existingStudent=await Student.findOne({ ...ownerFilter, _id: id });
        if(!existingStudent){
            return res.status(404).json({message:"Student not found"});
        }

        const updatedData = {
          studentName,
          gender,
          admissionDate,
          studentClass,
          parentName,
          contact,
          email,
          address,
          feeProfile: feeProfile ? sanitizeFeeProfile(feeProfile) : undefined,
        };

        Object.keys(updatedData).forEach((key) => {
          if (updatedData[key] === undefined) delete updatedData[key];
        });

        const isClassChanged =
          updatedData.studentClass &&
          String(updatedData.studentClass) !== String(existingStudent.studentClass);

        // If class changed new roll no 
        if(isClassChanged){
            const lastStudent=await Student
            .findOne({ ...ownerFilter, studentClass:updatedData.studentClass })
            .sort({rollNumber:-1});

            updatedData.rollNumber=lastStudent?lastStudent.rollNumber +1:1;

            const [fromClass, toClass] = await Promise.all([
              Class.findOne({ ...ownerFilter, _id: existingStudent.studentClass }).select("name").lean(),
              Class.findOne({ ...ownerFilter, _id: updatedData.studentClass }).select("name").lean(),
            ]);

            updatedData.$push = {
              promotionHistory: {
                fromClass: existingStudent.studentClass,
                toClass: updatedData.studentClass,
                fromClassName: fromClass?.name || "",
                toClassName: toClass?.name || "",
                promotedAt: today(),
              },
            };

             // Old class roll reorder
      await Student.updateMany(
        {
          ...ownerFilter,
          studentClass: existingStudent.studentClass,
          rollNumber: { $gt: existingStudent.rollNumber }
        },
        { $inc: { rollNumber: -1 } }
      );
    }

    if (status) {
      updatedData.status = status;

      if (status === "withdrawn") {
        if (!String(withdrawalReason || "").trim()) {
          return res.status(400).json({ message: "Withdrawal reason is required" });
        }
        updatedData.withdrawalDate = withdrawalDate || today();
        updatedData.withdrawalReason = (withdrawalReason || "").trim();
      }

      if (status === "active") {
        updatedData.withdrawalDate = "";
        updatedData.withdrawalReason = "";
      }
    }

    const updatedStudent = await Student.findOneAndUpdate(
      { ...ownerFilter, _id: id },
      updatedData,
      { new: true }
    ).populate("studentClass", "name");

    const [enrichedStudent] = await attachStudentSummaries(getOwnerId(req.user), [updatedStudent]);
    res.json(enrichedStudent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
    /* =========================
   ❌ DELETE STUDENT
========================= */
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const ownerFilter = buildOwnerFilter(req.user);

    const student = await Student.findOne({ ...ownerFilter, _id: id });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    await Student.deleteOne({ ...ownerFilter, _id: id });

    // Roll reorder after delete
    await Student.updateMany(
      {
        ...ownerFilter,
        studentClass: student.studentClass,
        rollNumber: { $gt: student.rollNumber }
      },
      { $inc: { rollNumber: -1 } }
    );

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};    

export const promoteStudentsToClass = async (req, res) => {
  try {
    const { currentClassId, targetClassId } = req.body;
    const ownerId = getOwnerId(req.user);
    const ownerFilter = buildOwnerFilter(req.user);

    if (!currentClassId || !targetClassId) {
      return res.status(400).json({ message: "Current class and target class are required" });
    }

    if (String(currentClassId) === String(targetClassId)) {
      return res.status(400).json({ message: "Target class must be different" });
    }

    const [fromClass, toClass] = await Promise.all([
      Class.findOne({ ...ownerFilter, _id: currentClassId }).select("name").lean(),
      Class.findOne({ ...ownerFilter, _id: targetClassId }).select("name").lean(),
    ]);

    if (!fromClass || !toClass) {
      return res.status(404).json({ message: "Class not found" });
    }

    const studentsToPromote = await Student.find({
      ownerId,
      studentClass: currentClassId,
      status: "active",
    }).sort({ rollNumber: 1 });

    if (!studentsToPromote.length) {
      return res.status(400).json({ message: "No active students found in selected class" });
    }

    const lastTargetStudent = await Student.findOne({ ownerId, studentClass: targetClassId })
      .sort({ rollNumber: -1 })
      .lean();

    let nextRollNumber = lastTargetStudent?.rollNumber || 0;

    for (const student of studentsToPromote) {
      nextRollNumber += 1;
      student.studentClass = targetClassId;
      student.rollNumber = nextRollNumber;
      student.promotionHistory.push({
        fromClass: currentClassId,
        toClass: targetClassId,
        fromClassName: fromClass.name,
        toClassName: toClass.name,
        promotedAt: today(),
      });
      await student.save();
    }

    const remainingStudents = await Student.find({
      ownerId,
      studentClass: currentClassId,
    }).sort({ rollNumber: 1 });

    for (let index = 0; index < remainingStudents.length; index += 1) {
      remainingStudents[index].rollNumber = index + 1;
      await remainingStudents[index].save();
    }

    res.json({
      message: `${studentsToPromote.length} students promoted successfully`,
      promotedCount: studentsToPromote.length,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

