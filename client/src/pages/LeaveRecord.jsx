import { useEffect, useState } from "react";
import HeadingNav from "../components/HeadingNav";
import Button from "../components/Button";
import Table from "../components/Table";
import Search from "../components/Search";
import ClassSelect from "../components/ClassSelect";
import { useDispatch, useSelector } from "react-redux";
import { fetchStudentLeaves } from "../features/attendanceThunk";
import { fetchTeacherLeaves } from "../features/teacherAttendanceThunk";

const LeaveRecord = () => {
  const dispatch = useDispatch();
  const studentLeaves = useSelector((state) => state.attendance.list);
  const teacherLeaves = useSelector((state) => state.teacherAttendance.list);

  const [activeTab, setActiveTab] = useState("students");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  useEffect(() => {
    if (activeTab === "students") {
      dispatch(
        fetchStudentLeaves({
          classId: selectedClass,
          date: selectedDate,
        })
      );
      return;
    }

    dispatch(
      fetchTeacherLeaves({
        date: selectedDate,
      })
    );
  }, [dispatch, activeTab, selectedClass, selectedDate]);

  const studentsColumns = [
    { header: "Name", accessor: "studentName" },
    { header: "Class", accessor: "class" },
    { header: "Roll No", accessor: "rollNo" },
    { header: "Date", accessor: "date" },
    { header: "Reason", accessor: "reason" },
  ];

  const teacherColumns = [
    { header: "Name", accessor: "teacherName" },
    { header: "Phone", accessor: "phone" },
    { header: "Date", accessor: "date" },
    { header: "Reason", accessor: "reason" },
  ];

  const studentData = (studentLeaves || [])
    .filter((item) => item.status?.toLowerCase() === "leave")
    .map((item) => ({
      studentName: item.student?.studentName || "--",
      rollNo: item.student?.rollNumber || "--",
      class: item.student?.studentClass?.name || item.class?.name || "--",
      classId: String(item.student?.studentClass?._id || item.class?._id || ""),
      reason: item.reason || "--",
      date: item.date || "--",
    }));

  const teacherData = (teacherLeaves || []).map((item) => ({
    teacherName: item.teacher?.teacherName || "--",
    phone: item.teacher?.mobileNumber || item.teacher?.phone || "--",
    date: item.date || "--",
    reason: item.reason || "--",
  }));

  const filteredStudentData = studentData.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.studentName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDate =
      selectedDate === "" || item.date?.slice(0, 10) === selectedDate;

    const matchesClass =
      selectedClass === "" || item.classId === String(selectedClass);

    return matchesSearch && matchesDate && matchesClass;
  });

  const filteredTeacherData = teacherData.filter((item) => {
    const matchesSearch =
      searchTerm === "" ||
      item.teacherName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesDate =
      selectedDate === "" || item.date?.slice(0, 10) === selectedDate;

    return matchesSearch && matchesDate;
  });

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text="Leave Record" />

      <div className="flex gap-2">
        <Button
          text="Students"
          onClick={() => setActiveTab("students")}
          variant={activeTab === "students" ? "primary" : "secondary"}
        />
        <Button
          text="Teachers"
          onClick={() => setActiveTab("teachers")}
          variant={activeTab === "teachers" ? "primary" : "secondary"}
        />
      </div>

      <div>
        {activeTab === "students" ? (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col md:flex-row gap-2">
              <Search
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder="Search by name..."
              />
              <ClassSelect
                selectedClass={selectedClass}
                onClassChange={setSelectedClass}
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border px-3 py-2 rounded-md"
              />
            </div>
            <Table columns={studentsColumns} data={filteredStudentData} />
          </div>
        ) : (
          <div className="flex flex-col gap-2">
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
            </div>
            <Table columns={teacherColumns} data={filteredTeacherData} />
          </div>
        )}
      </div>
    </div>
  );
};

export default LeaveRecord;
