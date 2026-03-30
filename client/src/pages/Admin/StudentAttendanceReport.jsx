import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useSelector } from "react-redux"
import HeadingNav from "../../components/HeadingNav"
import ClassSelect from "../../components/ClassSelect"
import MonthSelect from "../../components/MonthSelect"
import Table from "../../components/Table"
import Button from "../../components/Button"
import axiosInstance from "../../utils/axiosInstance"
import { toast } from "react-toastify"

const inputCls = "border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none bg-gray-50"
const currentYear = new Date().getFullYear()
const yearOptions = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i)

const PctBadge = ({ pct }) => {
  const low = pct < 75
  return (
    <span className={`text-xs font-bold px-2 py-0.5 rounded-full
      ${low ? "bg-red-100 text-red-600" : "bg-green-100 text-green-700"}`}>
      {pct}% {low ? "⚠️" : "✅"}
    </span>
  )
}

const StudentAttendanceReport = () => {
  const navigate = useNavigate()
  const user = useSelector(state => state.auth.user)
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin"

  const [reportType,  setReportType]  = useState("monthly")
  const [reportClass, setReportClass] = useState("")
  const [reportMonth, setReportMonth] = useState(new Date().getMonth() + 1)
  const [reportYear,  setReportYear]  = useState(new Date().getFullYear())
  const [reportTerm,  setReportTerm]  = useState("1")
  const [reportData,  setReportData]  = useState(null)
  const [loading,     setLoading]     = useState(false)

  const fetchReport = async () => {
    if (!reportClass) { toast.error("Please select class first"); return }

    setLoading(true)
    setReportData(null)
    try {
      let url    = ""
      let params = { classId: reportClass }

      if (reportType === "monthly") {
        url          = "/attendance/monthly"
        params.month = reportMonth
        params.year  = reportYear
      } else if (reportType === "yearly") {
        url         = "/attendance/yearly"
        params.year = reportYear
      } else {
        url          = "/attendance/term"
        params.term  = reportTerm
        params.year  = reportYear
      }

      const { data } = await axiosInstance.get(url, { params })
      setReportData(data)
    } catch {
      toast.error("Error in report loading")
    } finally {
      setLoading(false)
    }
  }

  const avgPct = reportData?.students?.length > 0
    ? Math.round(reportData.students.reduce((s, t) => s + t.percentage, 0) / reportData.students.length)
    : 0

  const reportTitle = () => {
    if (!reportData) return ""
    if (reportType === "monthly") return `Monthly Report — ${reportData.month}/${reportData.year}`
    if (reportType === "yearly")  return `Yearly Report — ${reportData.year}`
    return `${reportData.term} — ${reportData.year}`
  }

  const columns = [
    { header: "#",       accessor: (_, i) => <span className="text-gray-400">{i + 1}</span> },
    { header: "Name",    accessor: "studentName" },
    { header: "Present", accessor: row => <span className="text-green-600 font-semibold">{row.present}</span> },
    { header: "Absent",  accessor: row => <span className="text-red-500 font-semibold">{row.absent}</span>  },
    { header: "Leave",   accessor: row => <span className="text-yellow-500 font-semibold">{row.leave}</span> },
    { header: "Total",   accessor: "total" },
    { header: "%",       accessor: row => <PctBadge pct={row.percentage} /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text="Student Attendance Report" />

      <div className="px-4 flex flex-col gap-4 pb-10">

        {/* Back button */}
        <div>
          <Button
            text="← Back to Attendance"
            variant="secondary"
            size="sm"
            onClick={() => navigate(`${basePath}/student-attendance`)}
          />
        </div>

        {/* ── Filters ── */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-end">

          {/* Class */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Class *</label>
            <ClassSelect selectedClass={reportClass} onClassChange={setReportClass} />
          </div>

          {/* Report Type */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Report Type</label>
            <select value={reportType}
              onChange={e => { setReportType(e.target.value); setReportData(null) }}
              className={inputCls}>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
              <option value="term">Term-wise</option>
            </select>
          </div>

          {/* Monthly filters */}
          {reportType === "monthly" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Month / Year</label>
              <MonthSelect
                month={reportMonth}
                year={reportYear}
                onMonthChange={setReportMonth}
                onYearChange={setReportYear}
              />
            </div>
          )}

          {/* Yearly filter */}
          {reportType === "yearly" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Year</label>
              <select value={reportYear} onChange={e => setReportYear(e.target.value)} className={inputCls}>
                {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          )}

          {/* Term filter */}
          {reportType === "term" && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Term / Year</label>
              <div className="flex gap-2">
                <select value={reportTerm} onChange={e => setReportTerm(e.target.value)} className={inputCls}>
                  <option value="1">Term 1 (Jan - Jun)</option>
                  <option value="2">Term 2 (Jul - Dec)</option>
                </select>
                <select value={reportYear} onChange={e => setReportYear(e.target.value)} className={inputCls}>
                  {yearOptions.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          )}

          <Button
            text={loading ? "Loading..." : "Generate Report"}
            variant="primary"
            onClick={fetchReport}
          />
        </div>

        {/* ── Summary Cards ── */}
        {reportData && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-blue-400 uppercase tracking-wide">Total Days</p>
                <p className="text-2xl font-bold text-blue-700 mt-1">{reportData.totalDays}</p>
              </div>
              <div className="bg-gray-50 border border-gray-100 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Students</p>
                <p className="text-2xl font-bold text-gray-700 mt-1">{reportData.totalStudents}</p>
              </div>
              <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-green-500 uppercase tracking-wide">Avg Attendance</p>
                <p className="text-2xl font-bold text-green-700 mt-1">{avgPct}%</p>
              </div>
              <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                <p className="text-xs font-semibold text-red-400 uppercase tracking-wide">⚠️ Below 75%</p>
                <p className="text-2xl font-bold text-red-600 mt-1">{reportData.lowAttendanceCount}</p>
              </div>
            </div>

            {/* ── Table ── */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-700">{reportTitle()}</h3>
                <span className="text-xs text-gray-400">{reportData.students?.length}students</span>
              </div>
              <div className="p-4">
                {reportData.students?.length === 0 ? (
                  <div className="flex flex-col items-center py-10 text-gray-400 gap-2">
                    <span className="text-3xl">📋</span>
                    <p className="text-sm">No record found in this period...</p>
                  </div>
                ) : (
                  <Table columns={columns} data={reportData.students} />
                )}
              </div>
            </div>
          </>
        )}

        {/* ── Empty state ── */}
        {!reportData && !loading && (
          <div className="flex flex-col items-center py-16 text-gray-400 gap-2">
            <span className="text-5xl">📊</span>
            <p className="text-sm font-medium">Select Class and press Generate Report</p>
            <p className="text-xs">You can view Monthly, Yearly or Term-wise report</p>
          </div>
        )}

        {/* ── Loading state ── */}
        {loading && (
          <div className="flex flex-col items-center py-16 text-gray-400 gap-2">
            <span className="text-3xl animate-spin">⏳</span>
            <p className="text-sm">Report generating...</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default StudentAttendanceReport
