import React, { useEffect, useMemo, useState } from "react";
import Button from "./Button";
import { useDispatch, useSelector } from "react-redux";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { createTerm, updateTerm } from "../features/termThunk";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const toDate = (value) => (value ? new Date(value) : null);

const getMonthsInRange = (startDate, endDate) => {
  if (!startDate || !endDate) return [];
  const start = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  const months = [];

  while (start <= end) {
    months.push(MONTHS[start.getMonth()]);
    start.setMonth(start.getMonth() + 1);
  }
  return months;
};

const AddTermModal = ({ onClose, editData }) => {
  const dispatch = useDispatch();
  const terms = useSelector((state) => state.term.list || []);

  const [term, setTerm] = useState({
    _id: "",
    name: "",
    startDate: null,
    endDate: null,
    exam: "",
    status: "Upcoming",
    months: [],
  });
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!editData) return;
    setTerm({
      _id: editData._id || "",
      name: editData.name || "",
      startDate: toDate(editData.startDate),
      endDate: toDate(editData.endDate),
      exam: editData.exam || "",
      status: editData.status || "Upcoming",
      months: Array.isArray(editData.months) ? editData.months : [],
    });
  }, [editData]);

  const comparableTerms = useMemo(
    () => terms.filter((t) => t._id !== term._id),
    [terms, term._id]
  );
  const monthsInRange = useMemo(
    () => getMonthsInRange(term.startDate, term.endDate),
    [term.startDate, term.endDate]
  );

  useEffect(() => {
    if (!term.startDate || !term.endDate) return;
    setTerm((prev) => {
      const nextMonths = prev.months.filter((month) => monthsInRange.includes(month));
      return nextMonths.length === prev.months.length ? prev : { ...prev, months: nextMonths };
    });
  }, [monthsInRange, term.startDate, term.endDate]);

  const isOverlapping = (startDate, endDate) => {
    return comparableTerms.some((t) => {
      const tStart = new Date(t.startDate);
      const tEnd = new Date(t.endDate);
      return startDate <= tEnd && endDate >= tStart;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!term.name || !term.startDate || !term.endDate || !term.exam || !term.status) {
      setError("Please fill all required fields.");
      return;
    }
    if (term.startDate > term.endDate) {
      setError("End date must be on or after start date.");
      return;
    }
    if (!Array.isArray(term.months) || term.months.length === 0) {
      setError("Select at least one month.");
      return;
    }
    if (isOverlapping(term.startDate, term.endDate)) {
      setError("Selected dates overlap with an existing term.");
      return;
    }

    const payload = {
      name: term.name,
      startDate: term.startDate,
      endDate: term.endDate,
      exam: term.exam,
      status: term.status,
      months: term.months,
    };

    try {
      setIsSaving(true);
      if (term._id) {
        await dispatch(updateTerm({ id: term._id, data: payload })).unwrap();
      } else {
        await dispatch(createTerm(payload)).unwrap();
      }
      onClose();
    } catch (err) {
      setError(typeof err === "string" ? err : err?.message || "Failed to save term.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-xl w-full max-w-md p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{term._id ? "Edit Term" : "Add New Term"}</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700">X</button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Term Name *</label>
            <select
              className="border rounded-lg p-2 w-full"
              value={term.name}
              onChange={(e) => setTerm({ ...term, name: e.target.value })}
            >
              <option value="">Select Term</option>
              <option value="Term 1">Term 1</option>
              <option value="Term 2">Term 2</option>
              <option value="Term 3">Term 3</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Start Date *</label>
              <DatePicker
                selected={term.startDate}
                onChange={(date) => setTerm({ ...term, startDate: date })}
                dateFormat="dd MMM yyyy"
                className="border rounded-lg p-2 w-full"
                placeholderText="Start date"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">End Date *</label>
              <DatePicker
                selected={term.endDate}
                onChange={(date) => setTerm({ ...term, endDate: date })}
                dateFormat="dd MMM yyyy"
                minDate={term.startDate || undefined}
                className="border rounded-lg p-2 w-full"
                placeholderText="End date"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Exam *</label>
              <select
                className="border rounded-lg p-2 w-full"
                value={term.exam}
                onChange={(e) => setTerm({ ...term, exam: e.target.value })}
              >
                <option value="">Select Exam</option>
                <option value="Mid">Mid</option>
                <option value="Final">Final</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status *</label>
              <select
                className="border rounded-lg p-2 w-full"
                value={term.status}
                onChange={(e) => setTerm({ ...term, status: e.target.value })}
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Months *</label>
            <div className="grid grid-cols-3 gap-2 border rounded-lg p-3 max-h-40 overflow-y-auto">
              {(monthsInRange.length > 0 ? monthsInRange : MONTHS).map((m) => (
                <label key={m} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={term.months.includes(m)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setTerm((prev) => ({ ...prev, months: [...prev.months, m] }));
                      } else {
                        setTerm((prev) => ({
                          ...prev,
                          months: prev.months.filter((x) => x !== m),
                        }));
                      }
                    }}
                  />
                  {m}
                </label>
              ))}
            </div>
            {term.startDate && term.endDate && (
              <p className="mt-2 text-xs text-gray-500">
                Only months within the selected date range are available.
              </p>
            )}
          </div>
        </div>

        {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</p>}

        <div className="flex justify-end gap-2">
          <Button text="Cancel" variant="secondary" onClick={onClose} />
          <Button text={isSaving ? "Saving..." : term._id ? "Update" : "Save"} variant="primary" type="submit" />
        </div>
      </form>
    </div>
  );
};

export default AddTermModal;
