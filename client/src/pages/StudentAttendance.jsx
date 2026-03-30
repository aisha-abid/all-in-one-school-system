import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import HeadingNav from "../components/HeadingNav";
import Search from "../components/Search";
import ClassSelect from "../components/ClassSelect";
import Table from "../components/Table";
import Button from "../components/Button";
import { updateDraftAttendance } from "../features/AttendanceSlice";
import { fetchAttendanceByDate, saveBulkAttendance } from "../features/attendanceThunk";
import { fetchStudents } from "../features/studentThunk";
import { fetchClasses } from "../features/classThunks";
import { useNavigate } from "react-router-dom";
import { FaEdit, FaEye } from "react-icons/fa";

const StudentAttendance = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";
  const students = useSelector((state) => state.students.list);
  const attendanceList = useSelector((state) => state.attendance.list);
  const draft = useSelector((state) => state.attendance.draft || {});
  const isSaving = useSelector((state) => state.attendance.saving);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [reason, setReason] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString("en-CA"));
  const hasUnsavedRef = useRef(false);

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchClasses());
  }, [dispatch]);

  useEffect(() => {
    if (selectedDate) {
      dispatch(fetchAttendanceByDate({ classId: selectedClass, date: selectedDate }));
    }
  }, [selectedClass, selectedDate, dispatch]);

  const hasUnsaved = Object.keys(draft).length > 0;
  useEffect(() => { hasUnsavedRef.current = hasUnsaved; }, [hasUnsaved]);
  useEffect(() => { return () => { if (hasUnsavedRef.current) toast.info("You have unsaved attendance changes"); }; }, []);

  // Attendance counters
  const finalStudents = students
    .filter(s => (selectedClass ? s.studentClass?._id === selectedClass : true)
      && s.studentName.toLowerCase().includes(searchTerm.toLowerCase()))
    .map(s => {
      const saved = attendanceList.find(a => {
        const attendanceStudentId = typeof a.student === "object" ? a.student?._id : a.student;
        return attendanceStudentId === s._id && a.date === selectedDate;
      });
      return { ...s, status: draft[s._id]?.status || saved?.status || "", reason: draft[s._id]?.reason || saved?.reason || "" };
    });

  const presentCount = finalStudents.filter(s => s.status === "Present").length;
  const absentCount = finalStudents.filter(s => s.status === "Absent").length;
  const leaveCount = finalStudents.filter(s => s.status === "Leave").length;

  const handleAttendance = (student, status) => {
    if (!selectedClass) { toast.error("Please select class first"); return; }
    dispatch(updateDraftAttendance({ student, status, reason: "" }));
  };

  const handleSaveAttendance = () => {
    if (isSaving) return;
    if (!selectedClass) { toast.error("Select class before saving attendance"); return; }
    if (Object.keys(draft).length === 0) { toast.warning("No attendance marked to save"); return; }

    const records = Object.entries(draft).map(([studentId, obj]) => ({
      student: studentId,
      status: obj.status,
      reason: obj.reason || "",
    }));

    dispatch(saveBulkAttendance({ classId: selectedClass, date: selectedDate, records }));
  };

  const columns = [
    { header: "Name", accessor: "studentName" },
    { header: "Class", accessor: row => row.studentClass?.name || "" },
    { header: "Roll No", accessor: "rollNumber" },
    { 
      header: "Actions", 
      accessor: (row) => (
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition"
          onClick={() => {
            setSelectedStudent(row);
            setReason(row.reason || "");
          }}
        >
          <FaEye size={13}/>
        </button>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-2">
      <HeadingNav text="Student Attendance" />

      <div className="flex flex-col md:flex-row gap-2">
        <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} placeholder="Search by name..." />
        <ClassSelect selectedClass={selectedClass} onClassChange={setSelectedClass} />
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="border px-3 py-2 rounded-md" />
        {selectedClass ? (
          <Button
            onClick={handleSaveAttendance}
            text={isSaving ? "Saving..." : "Save"}
            disabled={isSaving}
          />
        ) : (
          <Button
            text="📊 Report"
            variant="secondary"
            onClick={() => navigate(`${basePath}/student-attendance-report`)}
          />
        )}
      </div>

      <div className="flex items-center justify-center text-gray-500 gap-5 bg-yellow-200 rounded px-2 py-1">
        <p>Present: {presentCount}</p>
        <p>Absent: {absentCount}</p>
        <p>Leave: {leaveCount}</p>    
      </div>

      <Table
        columns={columns}
        data={finalStudents}
        onMarkAttendance={handleAttendance}
        attendanceBeforeLastColumn
      />

      {/* ================= MODAL ================= */}
     {/* ================= MODAL ================= */}
{selectedStudent && (
  <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
    <div className="bg-white p-6 rounded-lg w-96 shadow-lg">

      <h2 className="text-lg font-semibold mb-4 border-b pb-2">
        Student Details
      </h2>

      <div className="space-y-2 text-sm">

        <p>
          <span className="font-medium">Name:</span> {selectedStudent.studentName}
        </p>

        <p>
          <span className="font-medium">Contact:</span>{" "}
          {selectedStudent.contact || "-"}
        </p>

        <p>
          <span className="font-medium">Status:</span>{" "}
          <span
            className={`font-medium ${
              selectedStudent.status === "Present"
                ? "text-green-600"
                : selectedStudent.status === "Absent"
                ? "text-red-600"
                : selectedStudent.status === "Leave"
                ? "text-yellow-600"
                : "text-gray-500"
            }`}
          >
            {selectedStudent.status || "-"}
          </span>
        </p>

        {/* Reason field only if Leave */}
        {selectedStudent.status === "Leave" && (
          <div className="mt-3">
            <label className="block text-sm font-medium">
              Leave Reason
            </label>

            <input
              type="text"
              placeholder="Enter reason..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="border w-full px-3 py-2 rounded-md mt-1 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2 mt-5">

        <Button
          onClick={() => setSelectedStudent(null)}
          text="Close"
          variant="secondary"
        />

        {selectedStudent.status === "Leave" && (
          <Button
            onClick={() => {
              dispatch(
                updateDraftAttendance({
                  student: selectedStudent._id,
                  status: selectedStudent.status,
                  reason: reason,
                })
              );
              setSelectedStudent(null);
            }}
            text="Save"
            variant="primary"
          />
        )}
      </div>
    </div>
  </div>
)}
    </div>
  );
};

export default StudentAttendance;
