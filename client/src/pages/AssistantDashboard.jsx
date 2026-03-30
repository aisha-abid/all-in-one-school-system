import React, { useEffect, useState, useCallback } from "react"
import { useNavigate } from "react-router-dom"
import axiosInstance from "../utils/axiosInstance"
import { FaUserGraduate, FaChalkboardTeacher, FaShoppingCart, FaArrowUp } from "react-icons/fa"

const StatCard = ({ icon, label, value, color, onClick }) => (
  <div onClick={onClick}
    className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4
      ${onClick ? "cursor-pointer hover:shadow-md transition" : ""}`}>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-gray-800">{value ?? "—"}</p>
    </div>
  </div>
)

const SectionCard = ({ title, children, action, actionLabel }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
      <h3 className="text-sm font-bold text-gray-700">{title}</h3>
      {action && (
        <button onClick={action} className="text-xs text-primary font-semibold hover:underline">
          {actionLabel}
        </button>
      )}
    </div>
    <div className="p-4">{children}</div>
  </div>
)

const Spinner = () => (
  <div className="flex items-center justify-center py-6">
    <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
)

const AssistantDashboard = () => {
  const navigate = useNavigate()
  const today    = new Date().toLocaleDateString("en-CA")

  const [studentCount,  setStudentCount]  = useState(null)
  const [teacherCount,  setTeacherCount]  = useState(null)
  const [todayPresent,  setTodayPresent]  = useState(0)
  const [todayAbsent,   setTodayAbsent]   = useState(0)
  const [todayLeave,    setTodayLeave]    = useState(0)
  const [recentSales,   setRecentSales]   = useState([])

  const [loadingStats,      setLoadingStats]      = useState(true)
  const [loadingAttendance, setLoadingAttendance] = useState(true)
  const [loadingSales,      setLoadingSales]      = useState(true)

  const fetchStats = useCallback(async () => {
    try {
      const [s, t] = await Promise.allSettled([
        axiosInstance.get("/students/all"),
        axiosInstance.get("/teachers/all"),
      ])
      if (s.status === "fulfilled") {
        const d = s.value.data
        setStudentCount(Array.isArray(d) ? d.length : d?.students?.length ?? 0)
      }
      if (t.status === "fulfilled") {
        const d = t.value.data
        setTeacherCount(Array.isArray(d) ? d.length : 0)
      }
    } catch { /* silent */ }
    finally { setLoadingStats(false) }
  }, [])

  const fetchAttendance = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/attendance/by-date", { params: { date: today } })
      const list = Array.isArray(data) ? data : []
      setTodayPresent(list.filter(a => a.status === "Present").length)
      setTodayAbsent(list.filter(a  => a.status === "Absent").length)
      setTodayLeave(list.filter(a   => a.status === "Leave").length)
    } catch { /* silent */ }
    finally { setLoadingAttendance(false) }
  }, [today])

  const fetchSales = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/stock/purchases")
      const list = Array.isArray(data) ? data : data?.purchases || []
      // Today's sales
      const todaySales = list
        .filter(p => p.date?.startsWith(today) || p.createdAt?.startsWith(today))
        .slice(0, 5)
      setRecentSales(todaySales)
    } catch { /* silent */ }
    finally { setLoadingSales(false) }
  }, [today])

  useEffect(() => {
    fetchStats()
    fetchAttendance()
    fetchSales()
  }, [fetchStats, fetchAttendance, fetchSales])

  const totalToday = todayPresent + todayAbsent + todayLeave

  // Get user name from localStorage
  const user = JSON.parse(localStorage.getItem("user") || "{}")

  return (
    <div className="flex flex-col gap-5 pb-10">

      {/* Header */}
      <div className="px-4 pt-4">
        <h1 className="text-xl font-bold text-gray-800">
          Welcome, {user?.name || "Assistant"} 👋
        </h1>
        <p className="text-xs text-gray-400 mt-0.5">
          {new Date().toLocaleDateString("en-PK", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      <div className="px-4 flex flex-col gap-5">

        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-2 gap-3">
          {loadingStats ? (
            Array(2).fill(0).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-24 animate-pulse" />
            ))
          ) : (
            <>
              <StatCard
                icon={<FaUserGraduate />}
                label="Total Students"
                value={studentCount}
                color="bg-blue-500"
                onClick={() => navigate("/assistant/student")}
              />
              <StatCard
                icon={<FaChalkboardTeacher />}
                label="Total Teachers"
                value={teacherCount}
                color="bg-purple-500"
                onClick={() => navigate("/assistant/teacher")}
              />
            </>
          )}
        </div>

        {/* ── Quick Actions ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-3">Quick Actions</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: "Mark Attendance", emoji: "📋", path: "/assistant/student-attendance" },
              { label: "Add Student",     emoji: "👤", path: "/assistant/addStudent"          },
              { label: "Sell Stationery", emoji: "🛍️", path: "/assistant/student-purchase"   },
              { label: "View Syllabus",   emoji: "📚", path: "/assistant/syllabus"            },
            ].map((a, i) => (
              <button key={i} onClick={() => navigate(a.path)}
                className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl bg-gray-50 hover:bg-primary/5 hover:border-primary/20 border border-transparent transition text-center">
                <span className="text-2xl">{a.emoji}</span>
                <span className="text-xs font-semibold text-gray-600">{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ── Row 2: Attendance + Sales ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

          {/* Today Attendance */}
          <SectionCard
            title="Today's Attendance"
            action={() => navigate("/assistant/student-attendance")}
            actionLabel="Mark →"
          >
            {loadingAttendance ? <Spinner /> : totalToday === 0 ? (
              <div className="flex flex-col items-center py-6 text-gray-400 gap-2">
                <span className="text-3xl">📋</span>
                <p className="text-sm">No attendance marked for today</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex gap-3">
                  <div className="flex-1 bg-green-50 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-green-700">{todayPresent}</p>
                    <p className="text-xs text-green-500 font-semibold mt-0.5">Present</p>
                  </div>
                  <div className="flex-1 bg-red-50 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-red-600">{todayAbsent}</p>
                    <p className="text-xs text-red-400 font-semibold mt-0.5">Absent</p>
                  </div>
                  <div className="flex-1 bg-yellow-50 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-yellow-600">{todayLeave}</p>
                    <p className="text-xs text-yellow-500 font-semibold mt-0.5">Leave</p>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div className="bg-green-500 h-2 rounded-full transition-all"
                    style={{ width: `${totalToday > 0 ? (todayPresent / totalToday) * 100 : 0}%` }} />
                </div>
                <p className="text-xs text-gray-400 text-center">
                  {totalToday > 0 ? Math.round((todayPresent / totalToday) * 100) : 0}% present today
                </p>
              </div>
            )}
          </SectionCard>

          {/* Today's Sales */}
          <SectionCard
            title="Today's Stationery Sales"
            action={() => navigate("/assistant/student-purchase")}
            actionLabel="View All →"
          >
            {loadingSales ? <Spinner /> : recentSales.length === 0 ? (
              <div className="flex flex-col items-center py-6 text-gray-400 gap-2">
                <span className="text-3xl">🛍️</span>
                <p className="text-sm">No sales recorded today</p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-gray-50">
                {recentSales.map((sale, i) => (
                  <div key={i} className="flex items-center justify-between py-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center text-xs">
                        <FaShoppingCart />
                      </span>
                      <div>
                        <p className="text-xs font-semibold text-gray-700">
                          {sale.student?.studentName || sale.studentName || "Student"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {sale.items?.length || 0} item(s)
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-green-600 flex items-center gap-1">
                      <FaArrowUp className="text-xs" />
                      Rs. {sale.totalAmount?.toLocaleString() || 0}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

        </div>
      </div>
    </div>
  )
}

export default AssistantDashboard
