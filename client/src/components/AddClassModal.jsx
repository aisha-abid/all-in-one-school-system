import { useEffect, useState } from "react"
import Button from "./Button"

// Reserved/invalid names jo allow nahi honge
const INVALID_NAMES = ["class", "classes", "section", "grade", "room"]

const AddClassModal = ({ onClose, onAdd, onUpdate, editingClass, isOpen }) => {
  const formatClassName = (name) =>
    name.toLowerCase().replace(/\s+/g, " ").trim().replace(/\b\w/g, c => c.toUpperCase())

  const [className, setClassName] = useState("")
  const [error,     setError]     = useState("")

  useEffect(() => {
    setClassName(editingClass ? editingClass.name : "")
    setError("")
  }, [editingClass, isOpen])

  if (!isOpen) return null

  const validate = (name) => {
    const trimmed = name.trim()

    if (!trimmed)
      return "Class name is required"

    if (trimmed.length < 3)
      return "Class name must be at least 3 characters"

    // Sirf "Class" ya "Classes" likhna allowed nahi
    if (INVALID_NAMES.includes(trimmed.toLowerCase()))
      return `"${trimmed}" is not a valid class name — please add a number or section e.g. "Class 5" or "Grade 10-A"`

    // Sirf spaces/numbers nahi hone chahiye
    if (/^\d+$/.test(trimmed))
      return "Class name cannot be only numbers"

    return null
  }

  const handleSubmit = async () => {
    const err = validate(className)
    if (err) { setError(err); return }

    const formattedName = formatClassName(className)
    const classData = {
      _id:           editingClass?._id,
      name:          formattedName,
      totalStudents: editingClass?.totalStudents ?? 0,
      totalSubjects: editingClass?.totalSubjects ?? 0,
      incharge:      editingClass?.incharge      ?? null,
    }
    try {
      if (editingClass) await onUpdate(classData)
      else await onAdd(classData)
      onClose()
    } catch (err) {
      setError(err.message || "Failed to save class")
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">

        <h2 className="text-base font-bold text-gray-800">
          {editingClass ? "Edit Class" : "Add New Class"}
        </h2>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
            Class Name *
          </label>
          <input
            type="text"
            placeholder='e.g. Class 5, Grade 10-A, Section B'
            value={className}
            onChange={e => { setClassName(e.target.value); setError("") }}
            className={`border px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40
              ${error ? "border-red-400 focus:ring-red-200" : "border-gray-200"}`}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            autoFocus
          />
          {error
            ? <p className="text-red-500 text-xs mt-0.5">{error}</p>
            : <p className="text-gray-400 text-xs mt-0.5">e.g. Class 5, Class 8-A, Grade 10</p>
          }
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <Button text="Cancel"  variant="secondary" size="sm" onClick={onClose} />
          <Button text={editingClass ? "Update" : "Create"} variant="primary" size="sm" onClick={handleSubmit} />
        </div>
      </div>
    </div>
  )
}

export default AddClassModal
