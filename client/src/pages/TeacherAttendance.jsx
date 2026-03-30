import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import HeadingNav from "../components/HeadingNav";
import Search from "../components/Search";
import Table from "../components/Table";
import Button from "../components/Button";
import { updateTeacherDraft} from "../features/teacherAttendanceSlice";
import { fetchTeachers } from "../features/teacherThunk";
import { fetchTeacherAttendanceByDate, saveBulkTeacherAttendance } from "../features/teacherAttendanceThunk";
import { useNavigate } from "react-router-dom";
import { FaEye } from "react-icons/fa";


const TeacherAttendance = () => {
  const dispatch = useDispatch();
  const navigate=useNavigate();
  const user = useSelector((state) => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";
  const teachers = useSelector((state) => state.teachers.list);
  const attendanceList = useSelector((state) => state.teacherAttendance.list);
  const draft = useSelector((state) => state.teacherAttendance.draft || {});
  const isSaving = useSelector((state) => state.teacherAttendance.saving);

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [reason, setReason] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA")
  );
  const hasUnsavedRef = useRef(false);

  useEffect(() => {
    dispatch(fetchTeachers());
  }, [dispatch]);

  useEffect(() => {
    if (selectedDate) {
      dispatch(
        fetchTeacherAttendanceByDate({
          date: selectedDate,
        })
      );
    }
  }, [selectedDate, dispatch]);

  const hasUnsaved = Object.keys(draft).length > 0;
  useEffect(() => {
    hasUnsavedRef.current = hasUnsaved;
  }, [hasUnsaved]);

  useEffect(() => {
    return () => {
      if (hasUnsavedRef.current) {
        toast.info("You have unsaved attendance changes");
      }
    };
  }, []);

  const columns = [
    { header: "Name", accessor: "teacherName" },
    { header: "Phone", accessor: (row) => row.mobileNumber || row.phone || "--" },
    {
      header: "Actions",
      accessor: (row) => (
        <button
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition"
          onClick={() => {
            setSelectedTeacher(row);
            setReason(row.reason || "");
          }}
        >
          <FaEye size={13} />
        </button>
      )
    },
  ];

  const handleAttendance = (teacher, status) => {
    dispatch(updateTeacherDraft({ teacher, status, reason: "" }));
  };

  const filteredTeachers = teachers.filter(
    (t) =>
      t.teacherName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const finalTeachers = filteredTeachers.map((t) => {
    const saved = attendanceList.find((a) => {
      const attendanceTeacherId =
        typeof a.teacher === "object" ? a.teacher?._id : a.teacher;
      return attendanceTeacherId === t._id && a.date === selectedDate;
    });

    return {
      ...t,
      status: draft[t._id]?.status || saved?.status || "",
      reason: draft[t._id]?.reason || saved?.reason || "",
    };
  });

  const presentCount = finalTeachers.filter(s => s.status === "Present").length;
  const absentCount = finalTeachers.filter(s => s.status === "Absent").length;
  const leaveCount = finalTeachers.filter(s => s.status === "Leave").length;

  const handleSaveAttendance = () => {
    if (isSaving) return;
    if (Object.keys(draft).length === 0) {
      toast.warning("No attendance marked to save");
      return;
    }

    const records = Object.entries(draft).map(([teacher, obj]) => ({
      teacher,
      status: obj.status,
      reason: obj.reason || "",
    }));

    dispatch(
      saveBulkTeacherAttendance({
        date: selectedDate,
        records,
      })
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <HeadingNav text="Teacher Attendance" />

      <div className="flex flex-col md:flex-row gap-2">
        <Search
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search by name..."
        />
        
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          className="border px-3 py-2 rounded-md"
        />
        <Button
          onClick={handleSaveAttendance}
          text={isSaving ? "Saving..." : "Save"}
          disabled={isSaving}
        />
         <Button
          text="📊 Report"
          variant="secondary"
          onClick={() => navigate(`${basePath}/teacher-attendance-report`)}
        />
      </div>

      <div className="flex items-center justify-center text-gray-500 gap-5 bg-yellow-200 rounded px-2 py-1">
        <p>Present: {presentCount}</p>
        <p>Absent: {absentCount}</p>
        <p>Leave: {leaveCount}</p>    
      </div>

      <Table columns={columns} data={finalTeachers} onMarkAttendance={handleAttendance} />

      {selectedTeacher && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white p-6 rounded-lg w-96 shadow-lg">
            <h2 className="text-lg font-semibold mb-4 border-b pb-2">
              Teacher Details
            </h2>

            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Name:</span> {selectedTeacher.teacherName}
              </p>

              <p>
                <span className="font-medium">Phone:</span>{" "}
                {selectedTeacher.mobileNumber || selectedTeacher.phone || "-"}
              </p>

              <p>
                <span className="font-medium">Status:</span>{" "}
                <span
                  className={`font-medium ${
                    selectedTeacher.status === "Present"
                      ? "text-green-600"
                      : selectedTeacher.status === "Absent"
                      ? "text-red-600"
                      : selectedTeacher.status === "Leave"
                      ? "text-yellow-600"
                      : "text-gray-500"
                  }`}
                >
                  {selectedTeacher.status || "-"}
                </span>
              </p>

              {selectedTeacher.status === "Leave" && (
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

            <div className="flex justify-end gap-2 mt-5">
              <Button
                onClick={() => setSelectedTeacher(null)}
                text="Close"
                variant="secondary"
              />

              {selectedTeacher.status === "Leave" && (
                <Button
                  onClick={() => {
                    dispatch(
                      updateTeacherDraft({
                        teacher: selectedTeacher._id,
                        status: selectedTeacher.status,
                        reason,
                      })
                    );
                    setSelectedTeacher(null);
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

export default TeacherAttendance;
