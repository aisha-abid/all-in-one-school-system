import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import HeadingNav from "../components/HeadingNav";
import { fetchClasses } from "../features/classThunks";
import { fetchSubjects } from "../features/subjectThunk";
import { getTeacherById } from "../features/teacherThunk";
import { setEditingTeacher } from "../features/teachers/TeacherSlice";
import axiosInstance from "../utils/axiosInstance";

const InfoRow = ({ label, value }) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</span>
    <span className="text-sm capitalize text-gray-800">{value || "-"}</span>
  </div>
);

const Section = ({ title, children }) => (
  <div className="space-y-3">
    <h3 className="border-b border-gray-100 pb-1 text-xs font-bold uppercase tracking-widest text-gray-400">
      {title}
    </h3>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3">{children}</div>
  </div>
);

const monthsList = [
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

const formatDateLabel = (value) => {
  if (!value) return "Not available";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const TeacherProfile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const basePath = user?.role === "principal" ? "/admin" : "/assistant";

  const { selectedTeacher: teacher, loading } = useSelector((state) => state.teachers);
  const classList = useSelector((state) => state.classes.classes);
  const subjectsByClass = useSelector((state) => state.subjects.subjectsByClass);

  const [profileInsights, setProfileInsights] = useState({
    loading: true,
    error: "",
    todayAttendance: null,
    monthlyAttendance: null,
    salaryRecord: null,
  });

  const inchargeClasses = classList.filter((cls) => cls.incharge === id);
  const allSubjects = subjectsByClass.flatMap((cls) =>
    cls.subjects.map((subject) => ({
      ...subject,
      className: cls.className || cls.name,
    }))
  );
  const assignedSubjects = allSubjects.filter((subject) => subject.teacher?._id === id);

  useEffect(() => {
    dispatch(getTeacherById(id));
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
  }, [dispatch, id]);

  useEffect(() => {
    let isMounted = true;

    const today = new Date();
    const currentDate = today.toISOString().split("T")[0];
    const currentMonthNumber = today.getMonth();
    const attendanceMonth = String(currentMonthNumber + 1).padStart(2, "0");
    const salaryMonth = monthsList[currentMonthNumber];
    const currentYear = String(today.getFullYear());

    setProfileInsights((current) => ({
      ...current,
      loading: true,
      error: "",
    }));

    const requests = [
      axiosInstance.get("/teacher-attendance/date", { params: { date: currentDate } }),
      axiosInstance.get("/teacher-attendance/monthly", {
        params: { month: attendanceMonth, year: currentYear },
      }),
    ];

    if (user?.role === "principal") {
      requests.push(
        axiosInstance.get("/salaries", {
          params: { month: salaryMonth, year: currentYear },
        })
      );
    }

    Promise.all(requests)
      .then(([todayAttendanceRes, monthlyAttendanceRes, salaryRes]) => {
        if (!isMounted) return;

        const todayAttendance =
          (todayAttendanceRes.data || []).find((record) => {
            const teacherId =
              typeof record.teacher === "object" ? record.teacher?._id : record.teacher;
            return String(teacherId) === String(id);
          }) || null;

        const monthlyAttendance =
          (monthlyAttendanceRes.data?.teachers || []).find(
            (record) => String(record.teacherId) === String(id)
          ) || null;

        const salaryRecord =
          user?.role === "principal"
            ? (() => {
                const salaryItems = salaryRes?.data || [];
                const currentMonthRecord = salaryItems.find(
                  (record) =>
                    String(record.staffId) === String(id) &&
                    record.month === salaryMonth &&
                    Number(record.year) === Number(currentYear)
                );

                if (currentMonthRecord) return currentMonthRecord;

                return (
                  salaryItems.find(
                    (record) =>
                      String(record.staffId) === String(id) &&
                      Number(record.year) === Number(currentYear)
                  ) || null
                );
              })()
            : null;

        setProfileInsights({
          loading: false,
          error: "",
          todayAttendance,
          monthlyAttendance,
          salaryRecord,
        });
      })
      .catch((error) => {
        if (!isMounted) return;

        setProfileInsights({
          loading: false,
          error: error?.response?.data?.message || error?.message || "Failed to load teacher insights",
          todayAttendance: null,
          monthlyAttendance: null,
          salaryRecord: null,
        });
      });

    return () => {
      isMounted = false;
    };
  }, [id, user?.role]);

  const employmentColors = {
    "Full-time": "bg-green-100 text-green-700",
    "Part-time": "bg-yellow-100 text-yellow-700",
    Contract: "bg-orange-100 text-orange-700",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <div className="flex flex-col items-center gap-2">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!teacher) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-400">
        <p>Teacher not found.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text="Teacher Profile" />

      <div className="flex items-center justify-end px-4">
        <Button
          text="Edit Teacher"
          variant="primary"
          size="sm"
          onClick={() => {
            dispatch(setEditingTeacher(teacher));
            navigate(`${basePath}/addTeacher`);
          }}
        />
      </div>

      <div className="mx-auto w-full max-w-5xl space-y-4 px-4">
        {profileInsights.error && (
          <div className="rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {profileInsights.error}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex items-center gap-5 bg-primary px-6 py-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-white/30 bg-white/20 text-3xl font-bold text-white">
              {teacher.teacherName?.charAt(0)?.toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold text-white">{teacher.teacherName}</h2>
              <p className="text-sm text-white/70">
                {teacher.designation || "Teacher"}
                {teacher.department ? ` • ${teacher.department}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {teacher.employmentType && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${employmentColors[teacher.employmentType] || "bg-white/20 text-white"}`}
                  >
                    {teacher.employmentType}
                  </span>
                )}
                {inchargeClasses.length > 0 && (
                  <span className="rounded-full bg-white/20 px-2 py-0.5 text-xs font-semibold text-white">
                    Incharge: {inchargeClasses.map((cls) => cls.name).join(", ")}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6">
            <Section title="Personal Information">
              <InfoRow label="Gender" value={teacher.gender} />
              <InfoRow label="CNIC" value={teacher.cnic} />
              <InfoRow label="Mobile" value={teacher.mobileNumber} />
              <InfoRow label="Email" value={teacher.email} />
              <InfoRow label="Emergency Contact" value={teacher.emergencyName} />
              <InfoRow label="Emergency Number" value={teacher.emergencyNumber} />
              {teacher.address && (
                <div className="col-span-2 flex flex-col gap-0.5 md:col-span-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gray-400">Address</span>
                  <span className="text-sm text-gray-800">{teacher.address}</span>
                </div>
              )}
            </Section>

            <Section title="Academic Information">
              <InfoRow label="Qualification" value={teacher.qualification} />
              <InfoRow label="Specialization" value={teacher.specialization} />
              <InfoRow
                label="Experience"
                value={teacher.experience ? `${teacher.experience} years` : null}
              />
              <InfoRow label="Previous School" value={teacher.previousSchool} />
              <InfoRow label="Certifications" value={teacher.certifications} />
            </Section>

            <Section title="Job Information">
              <InfoRow label="Department" value={teacher.department} />
              <InfoRow label="Designation" value={teacher.designation} />
              <InfoRow label="Employment Type" value={teacher.employmentType} />
              <InfoRow label="Joining Date" value={teacher.joiningDate?.split("T")[0]} />
            </Section>

            <Section title="Attendance & Salary Snapshot">
              <InfoRow label="Today Status" value={profileInsights.todayAttendance?.status || "Not Marked"} />
              <InfoRow label="Leave Reason" value={profileInsights.todayAttendance?.reason || null} />
              <InfoRow
                label="Monthly Summary"
                value={
                  profileInsights.monthlyAttendance
                    ? `${profileInsights.monthlyAttendance.present} present / ${profileInsights.monthlyAttendance.absent} absent / ${profileInsights.monthlyAttendance.leave} leave`
                    : "No record"
                }
              />
              <InfoRow
                label="Attendance Rate"
                value={
                  profileInsights.monthlyAttendance
                    ? `${profileInsights.monthlyAttendance.percentage}%`
                    : "0%"
                }
              />
              <InfoRow
                label="Salary Status"
                value={
                  user?.role === "principal"
                    ? profileInsights.salaryRecord?.status || "Not Created"
                    : "Visible to principal only"
                }
              />
              <InfoRow
                label="Payment Date"
                value={
                  user?.role === "principal"
                    ? formatDateLabel(profileInsights.salaryRecord?.paymentDate)
                    : "Visible to principal only"
                }
              />
              <InfoRow
                label="Net Salary"
                value={
                  user?.role === "principal" && profileInsights.salaryRecord
                    ? `Rs ${Number(profileInsights.salaryRecord.netSalary || 0).toLocaleString()}`
                    : user?.role === "principal"
                      ? "Not available"
                      : "Visible to principal only"
                }
              />
              <InfoRow
                label="Base Salary"
                value={
                  user?.role === "principal" && profileInsights.salaryRecord
                    ? `Rs ${Number(profileInsights.salaryRecord.baseSalary || 0).toLocaleString()}`
                    : user?.role === "principal"
                      ? "Not available"
                      : "Visible to principal only"
                }
              />
            </Section>

            {assignedSubjects.length > 0 && (
              <div className="space-y-3">
                <h3 className="border-b border-gray-100 pb-1 text-xs font-bold uppercase tracking-widest text-gray-400">
                  Assigned Subjects
                </h3>
                <div className="flex flex-wrap gap-2">
                  {assignedSubjects.map((subject) => (
                    <div key={subject._id} className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2">
                      <span className="text-sm font-medium text-blue-800">{subject.name}</span>
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs text-blue-600">
                        {subject.className}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherProfile;
