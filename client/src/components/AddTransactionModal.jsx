import React, { useEffect, useState } from "react"
import Button from "./Button"

const MANUAL_INCOME = [
  { value: "admission_fee", label: "Admission Fee" },
  { value: "fine", label: "Fine / Penalty" },
  { value: "donation", label: "Donation" },
  { value: "other_income", label: "Other Income" },
]

const MANUAL_EXPENSE = [
  { value: "electricity", label: "Electricity Bill" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other_expense", label: "Other Expense" },
]

const inputCls = "border border-gray-200 px-3 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 bg-gray-50 focus:bg-white w-full"

const getInitialForm = () => ({
  type: "income",
  category: "",
  amount: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
})

const AddTransactionModal = ({ isOpen, onClose, onAdd }) => {
  const [form, setForm] = useState(getInitialForm)

  useEffect(() => {
    if (!isOpen) {
      setForm(getInitialForm())
    }
  }, [isOpen])

  if (!isOpen) return null

  const categories = form.type === "income" ? MANUAL_INCOME : MANUAL_EXPENSE

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category || !form.amount) return

    try {
      await onAdd(form)
      onClose()
    } catch {
      // Keep form values on failure so user can retry.
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-gray-700">Add Manual Entry</h3>
          <p className="text-xs text-gray-400 mt-1">
            Fee, salary and stationery are recorded automatically. Add only manual entries here.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Type *</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "income", category: "" })}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition
                  ${form.type === "income"
                    ? "bg-green-500 text-white border-green-500"
                    : "bg-white text-gray-500 border-gray-200 hover:border-green-300"}`}
              >
                Income
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, type: "expense", category: "" })}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition
                  ${form.type === "expense"
                    ? "bg-red-500 text-white border-red-500"
                    : "bg-white text-gray-500 border-gray-200 hover:border-red-300"}`}
              >
                Expense
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Category *</label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className={inputCls}
              required
            >
              <option value="">Select category</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Amount (Rs.) *</label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 5000"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className={inputCls}
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Description</label>
            <input
              type="text"
              placeholder="e.g. Electricity bill March"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button text="Cancel" variant="secondary" size="sm" onClick={onClose} />
            <Button text="Add Entry" variant="primary" size="sm" type="submit" />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddTransactionModal
