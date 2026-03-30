import React, { useCallback, useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import axiosInstance from "../../utils/axiosInstance"
import { FaArrowDown, FaArrowUp, FaChalkboardTeacher, FaMoneyBillWave, FaUserGraduate, FaWallet } from "react-icons/fa"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts"

const StatCard = ({ icon, label, value, sub, color, onClick }) => (
  <div
    onClick={onClick}
    className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4 ${
      onClick ? "cursor-pointer hover:shadow-md transition" : ""
    }`}
  >
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
      <p className="text-2xl font-bold text-secondary">{value ?? "-"}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
)

const SectionCard = ({ title, children, action, actionLabel, loading }) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
    <div className="px-5 py-3 border-b border-gray-100 bg-light flex items-center justify-between">
      <h3 className="text-sm font-bold text-secondary">{title}</h3>
      {action && (
        <button
          onClick={action}
          className="text-xs text-primary font-semibold hover:text-secondary transition-colors"
        >
          {actionLabel}
        </button>
      )}
    </div>
    <div className="p-4">{loading ? <Spinner /> : children}</div>
  </div>
)

const Spinner = () => (
  <div className="flex items-center justify-center py-6">
    <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
)

const EmptyState = ({ message }) => (
  <div className="flex flex-col items-center py-6 text-gray-400 gap-2">
    <p className="text-sm">{message}</p>
  </div>
)

const CATEGORY_LABELS = {
  student_fee: "Student Fee",
  stationery_sale: "Stationery Sale",
  admission_fee: "Admission Fee",
  fine: "Fine",
  donation: "Donation",
  other_income: "Other Income",
  salary: "Salary",
  electricity: "Electricity",
  maintenance: "Maintenance",
  stock_purchase: "Stock Purchase",
  other_expense: "Other Expense",
}

const AdminDashboard = () => {
  const navigate = useNavigate()
  const today = new Date().toLocaleDateString("en-CA")
  const year = new Date().getFullYear()

  const [studentCount, setStudentCount] = useState(null)
  const [teacherCount, setTeacherCount] = useState(null)
  const [totalIncome, setTotalIncome] = useState(null)
  const [netBalance, setNetBalance] = useState(null)
  const [todayPresent, setTodayPresent] = useState(0)
  const [todayAbsent, setTodayAbsent] = useState(0)
  const [todayLeave, setTodayLeave] = useState(0)
  const [recentTx, setRecentTx] = useState([])
  const [chartData, setChartData] = useState([])

  const [loadingStats, setLoadingStats] = useState(true)
  const [loadingAttendance, setLoadingAttendance] = useState(true)
  const [loadingTx, setLoadingTx] = useState(true)
  const [loadingChart, setLoadingChart] = useState(true)

  const fetchStats = useCallback(async () => {
    try {
      const [studentRes, teacherRes] = await Promise.allSettled([
        axiosInstance.get("/students/all"),
        axiosInstance.get("/teachers/all"),
      ])

      if (studentRes.status === "fulfilled") {
        const data = studentRes.value.data
        setStudentCount(Array.isArray(data) ? data.length : data?.students?.length ?? 0)
      }

      if (teacherRes.status === "fulfilled") {
        const data = teacherRes.value.data
        setTeacherCount(Array.isArray(data) ? data.length : 0)
      }
    } catch (error) {
      console.error("AdminDashboard stats fetch failed", error)
    } finally {
      setLoadingStats(false)
    }
  }, [])

  const fetchAttendance = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/attendance/by-date", { params: { date: today } })
      const list = Array.isArray(data) ? data : []
      setTodayPresent(list.filter((item) => item.status === "Present").length)
      setTodayAbsent(list.filter((item) => item.status === "Absent").length)
      setTodayLeave(list.filter((item) => item.status === "Leave").length)
    } catch (error) {
      console.error("AdminDashboard attendance fetch failed", error)
    } finally {
      setLoadingAttendance(false)
    }
  }, [today])

  const fetchTransactions = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/transactions/all", { params: { year } })
      setTotalIncome(data.summary?.totalIncome || 0)
      setNetBalance(data.summary?.netBalance || 0)
      setRecentTx((data.transactions || []).slice(0, 5))
    } catch (error) {
      console.error("AdminDashboard transactions fetch failed", error)
    } finally {
      setLoadingTx(false)
    }
  }, [year])

  const fetchChart = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/transactions/summary", { params: { year } })
      setChartData(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error("AdminDashboard chart fetch failed", error)
    } finally {
      setLoadingChart(false)
    }
  }, [year])

  useEffect(() => {
    fetchStats()
    fetchAttendance()
    fetchTransactions()
    fetchChart()
  }, [fetchStats, fetchAttendance, fetchTransactions, fetchChart])

  const totalToday = todayPresent + todayAbsent + todayLeave

  return (
    <div className="flex flex-col gap-5 pb-10 bg-light min-h-screen">
      <div className="bg-secondary px-6 pt-6 pb-8 rounded-b-3xl shadow-sm">
        <p className="text-white/60 text-xs font-medium uppercase tracking-widest mb-1">
          {new Date().toLocaleDateString("en-PK", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-white/60 text-sm mt-1">Important school overview</p>
      </div>

      <div className="px-4 flex flex-col gap-5 -mt-3">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {loadingStats ? (
            Array(4)
              .fill(0)
              .map((_, index) => (
                <div key={index} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 h-24 animate-pulse" />
              ))
          ) : (
            <>
              <StatCard
                icon={<FaUserGraduate />}
                label="Total Students"
                value={studentCount}
                color="bg-primary"
                onClick={() => navigate("/admin/student")}
              />
              <StatCard
                icon={<FaChalkboardTeacher />}
                label="Total Teachers"
                value={teacherCount}
                color="bg-secondary"
                onClick={() => navigate("/admin/teacher")}
              />
              <StatCard
                icon={<FaMoneyBillWave />}
                label="Total Income"
                value={totalIncome !== null ? `Rs. ${totalIncome.toLocaleString()}` : "-"}
                sub={`Year ${year}`}
                color="bg-accent"
                onClick={() => navigate("/admin/cashbook")}
              />
              <StatCard
                icon={<FaWallet />}
                label="Net Balance"
                value={netBalance !== null ? `Rs. ${netBalance.toLocaleString()}` : "-"}
                sub="Income - Expense"
                color={netBalance >= 0 ? "bg-primary" : "bg-highlight"}
                onClick={() => navigate("/admin/cashbook")}
              />
            </>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SectionCard
            title="Today's Attendance"
            action={() => navigate("/admin/student-attendance")}
            actionLabel="Mark Attendance"
            loading={loadingAttendance}
          >
            {totalToday === 0 ? (
              <EmptyState message="No attendance marked for today" />
            ) : (
              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-primary/10 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-primary">{todayPresent}</p>
                    <p className="text-xs text-primary/70 font-semibold mt-0.5">Present</p>
                  </div>
                  <div className="bg-highlight/10 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-highlight">{todayAbsent}</p>
                    <p className="text-xs text-highlight/70 font-semibold mt-0.5">Absent</p>
                  </div>
                  <div className="bg-accent/20 rounded-xl px-4 py-3 text-center">
                    <p className="text-2xl font-bold text-secondary">{todayLeave}</p>
                    <p className="text-xs text-secondary/70 font-semibold mt-0.5">Leave</p>
                  </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-primary h-2 rounded-full transition-all"
                    style={{ width: `${totalToday > 0 ? (todayPresent / totalToday) * 100 : 0}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {totalToday > 0 ? Math.round((todayPresent / totalToday) * 100) : 0}% present today
                </p>
              </div>
            )}
          </SectionCard>

          <SectionCard
            title="Recent Transactions"
            action={() => navigate("/admin/cashbook")}
            actionLabel="View All"
            loading={loadingTx}
          >
            {recentTx.length === 0 ? (
              <EmptyState message="No transactions found" />
            ) : (
              <div className="flex flex-col divide-y divide-gray-50">
                {recentTx.map((tx, index) => (
                  <div key={index} className="flex items-center justify-between py-2.5 gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${
                          tx.type === "income" ? "bg-primary/10 text-primary" : "bg-highlight/10 text-highlight"
                        }`}
                      >
                        {tx.type === "income" ? <FaArrowUp /> : <FaArrowDown />}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-secondary truncate">
                          {CATEGORY_LABELS[tx.category] || tx.category}
                        </p>
                        <p className="text-xs text-gray-400 truncate">{tx.description || "-"}</p>
                      </div>
                    </div>
                    <span className={`text-sm font-bold whitespace-nowrap ${tx.type === "income" ? "text-primary" : "text-highlight"}`}>
                      {tx.type === "income" ? "+" : "-"} Rs. {tx.amount?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <SectionCard title={`Income vs Expense - ${year}`} loading={loadingChart}>
            {chartData.length === 0 ? (
              <EmptyState message="No chart data available" />
            ) : (
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} barSize={12}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="monthName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`} />
                  <Tooltip
                    formatter={(value) => `Rs. ${value.toLocaleString()}`}
                    contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb", fontSize: "12px" }}
                  />
                  <Bar dataKey="income" fill="#1d5452" radius={[4, 4, 0, 0]} name="Income" />
                  <Bar dataKey="expense" fill="#f3551c" radius={[4, 4, 0, 0]} name="Expense" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
