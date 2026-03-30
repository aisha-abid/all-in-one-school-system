import React, { useEffect, useState } from "react"
import HeadingNav from "../../components/HeadingNav"
import Button from "../../components/Button"
import Table from "../../components/Table"
import DeleteModal from "../../components/DeleteModal"
import MonthSelect from "../../components/MonthSelect"
import AddTransactionModal from "../../components/AddTransactionModal"
import { FaTrash } from "react-icons/fa"
import axiosInstance from "../../utils/axiosInstance"
import { toast } from "react-toastify"

const ALL_CATEGORIES = [
  { value: "student_fee",     label: "Student Fee" },
  { value: "stationery_sale", label: "Stationery Sale" },
  { value: "admission_fee",   label: "Admission Fee" },
  { value: "fine",            label: "Fine" },
  { value: "donation",        label: "Donation" },
  { value: "other_income",    label: "Other Income" },
  { value: "salary",          label: "Salary" },
  { value: "electricity",     label: "Electricity" },
  { value: "maintenance",     label: "Maintenance" },
  { value: "stock_purchase",  label: "Stock Purchase" },
  { value: "other_expense",   label: "Other Expense" },
]

const getCategoryLabel = (val) =>
  ALL_CATEGORIES.find(c => c.value === val)?.label || val

const CashBook = () => {
  const [transactions, setTransactions] = useState([])
  const [totalIncome,  setTotalIncome]  = useState(0)
  const [totalExpense, setTotalExpense] = useState(0)
  const [netBalance,   setNetBalance]   = useState(0)
  const [filterMonth,  setFilterMonth]  = useState("")
  const [filterYear,   setFilterYear]   = useState(new Date().getFullYear())
  const [filterType,   setFilterType]   = useState("")
  const [deleteOpen,   setDeleteOpen]   = useState(false)
  const [deleteId,     setDeleteId]     = useState(null)
  const [modalOpen,    setModalOpen]    = useState(false)

  // ── Fetch ──────────────────────────────────────────
  const fetchTransactions = async () => {
    try {
      const params = { year: filterYear }
      if (filterMonth) params.month = filterMonth
      if (filterType)  params.type  = filterType

      const { data } = await axiosInstance.get("/transactions/all", { params })
      setTransactions(data.transactions  || [])
      setTotalIncome(data.summary?.totalIncome   || 0)
      setTotalExpense(data.summary?.totalExpense || 0)
      setNetBalance(data.summary?.netBalance     || 0)
    } catch {
      toast.error("Failed to load transactions")
    }
  }

  useEffect(() => {
    fetchTransactions()
  }, [filterMonth, filterYear, filterType])

  // ── Add ────────────────────────────────────────────
  const handleAdd = async (formData) => {
    try {
      await axiosInstance.post("/transactions/add", formData)
      toast.success("Entry added successfully.")
      await fetchTransactions()
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to add")
      throw err
    }
  }

  // ── Delete ─────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    try {
      await axiosInstance.delete(`/transactions/${deleteId}`)
      toast.success("Entry deleted successfully.")
      await fetchTransactions()
    } catch {
      toast.error("Failed to delete")
    } finally {
      setDeleteOpen(false)
      setDeleteId(null)
    }
  }

  // ── Table columns ──────────────────────────────────
  const columns = [
    {
      header: "Date",
      accessor: row => (
        <span className="text-xs text-gray-500">
          {new Date(row.date).toLocaleDateString("en-PK", { day: "2-digit", month: "short", year: "numeric" })}
        </span>
      )
    },
    {
      header: "Type",
      accessor: row => (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
          ${row.type === "income" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-600"}`}>
          {row.type === "income" ? "Income" : "Expense"}
        </span>
      )
    },
    {
      header: "Category",
      accessor: row => getCategoryLabel(row.category)
    },
    {
      header: "Description",
      accessor: row => (
        <span className="text-gray-500">{row.description || "-"}</span>
      )
    },
    {
      header: "Amount",
      accessor: row => (
        <span className={`font-semibold ${row.type === "income" ? "text-green-600" : "text-red-500"}`}>
          {row.type === "income" ? "+" : "-"} Rs. {row.amount?.toLocaleString()}
        </span>
      )
    },
    {
      header: "Balance",
      accessor: row => (
        <span className={`font-bold ${row.runningBalance >= 0 ? "text-gray-800" : "text-red-600"}`}>
          Rs. {row.runningBalance?.toLocaleString()}
        </span>
      )
    },
    {
      header: "Action",
      accessor: row =>
        row.referenceId ? (
          <span className="text-xs text-gray-300 italic">Auto</span>
        ) : (
          <button
            onClick={() => { setDeleteId(row._id); setDeleteOpen(true) }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition">
            <FaTrash size={12} />
          </button>
        )
    }
  ]

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text="Cash Book & Expenses" />

      <div className="px-4 flex flex-col gap-4 pb-10">

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-green-500 uppercase tracking-wide">Total Income</p>
            <p className="text-2xl font-bold text-green-700 mt-1">Rs. {totalIncome.toLocaleString()}</p>
          </div>
          <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3">
            <p className="text-xs font-semibold text-red-400 uppercase tracking-wide">Total Expense</p>
            <p className="text-2xl font-bold text-red-600 mt-1">Rs. {totalExpense.toLocaleString()}</p>
          </div>
          <div className={`border rounded-xl px-4 py-3 ${netBalance >= 0 ? "bg-blue-50 border-blue-100" : "bg-orange-50 border-orange-100"}`}>
            <p className={`text-xs font-semibold uppercase tracking-wide ${netBalance >= 0 ? "text-blue-400" : "text-orange-400"}`}>Net Balance</p>
            <p className={`text-2xl font-bold mt-1 ${netBalance >= 0 ? "text-blue-700" : "text-orange-600"}`}>Rs. {netBalance.toLocaleString()}</p>
          </div>
        </div>

        {/* Filters + Add button */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex flex-wrap gap-3 items-center">
            <MonthSelect
              month={filterMonth}
              year={filterYear}
              onMonthChange={val => {
                setFilterMonth(val)
              }}
              onYearChange={val => setFilterYear(val)}
            />
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none bg-gray-50">
              <option value="">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>
            <Button text="Reset" variant="secondary" size="sm"
              onClick={() => {
                setFilterMonth("")
                setFilterYear(new Date().getFullYear())
                setFilterType("")
              }} />
          </div>
          <Button text="+ Add Entry" variant="primary" size="sm" onClick={() => setModalOpen(true)} />
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h3 className="text-sm font-bold text-gray-700">Transaction Ledger</h3>
            <span className="text-xs text-gray-400">{transactions.length} entries</span>
          </div>
          <div className="p-4">
            <Table columns={columns} data={transactions} />
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddTransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onAdd={handleAdd}
      />

      <DeleteModal
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteId(null) }}
        onConfirm={handleDeleteConfirm}
        message="Are you sure you want to delete this entry?"
      />
    </div>
  )
}

export default CashBook

