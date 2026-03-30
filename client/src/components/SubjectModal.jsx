import React, { useEffect, useState } from "react";
import Button from "./Button";
import { useSelector } from "react-redux";
import { getTeacherOptionLabel } from "../utils/teacherOptionLabel";

const SubjectModal = ({
  onClose,
  onAdd,
  onUpdate,
  classId,
  isOpen,
  editingSubject,
}) => {
  const [subjectName, setSubjectName] = useState("");
  const [subjectCode, setSubjectCode] = useState("");
  const [assignedTeacher, setAssignedTeacher] = useState("");
  const [error, setError] = useState("");

  const teacherList = useSelector((state) => state.teachers.list);
  const subjectsByClass = useSelector((state) => state.subjects.subjectsByClass);
  const isEditMode = Boolean(editingSubject?._id);

  useEffect(() => {
    if (!isOpen) return;

    if (isEditMode) {
      setSubjectName(editingSubject?.name || "");
      setSubjectCode(editingSubject?.code || "");
      setAssignedTeacher(editingSubject?.teacher?._id || "");
      setError("");
      return;
    }

    setSubjectName("");
    setSubjectCode("");
    setAssignedTeacher("");
    setError("");
  }, [isOpen, isEditMode, editingSubject]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subjectName.trim()) {
      setError("Subject name is required");
      return;
    }
    if (!subjectCode.trim()) {
      setError("Subject code is required");
      return;
    }
    if (!/^[A-Za-z]{2,10}-\d{2,3}$/.test(subjectCode.trim())) {
      setError("Use subject code format like ENG-02");
      return;
    }
    if (!classId) {
      setError("Class not selected");
      return;
    }

    const payload = {
      name: subjectName.trim(),
      code: subjectCode.trim(),
      teacher: assignedTeacher || null,
      classId,
    };

    try {
      if (isEditMode) {
        await onUpdate?.({ ...payload, subjectId: editingSubject._id });
      } else {
        await onAdd?.(payload);
      }

      setSubjectName("");
      setSubjectCode("");
      setAssignedTeacher("");
      setError("");
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save subject");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">
        <h2 className="text-base font-bold text-gray-800">
          {isEditMode ? "Edit Subject" : "Add New Subject"}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Subject Name *
            </label>
            <input
              type="text"
              placeholder="e.g. Mathematics"
              value={subjectName}
              onChange={(e) => {
                setSubjectName(e.target.value);
                setError("");
              }}
              className={`border px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                error ? "border-red-400" : "border-gray-200"
              }`}
            />
            {error && <p className="text-red-500 text-xs">{error}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Subject Code *
            </label>
            <input
              type="text"
              placeholder="e.g. ENG-02"
              value={subjectCode}
              onChange={(e) => {
                setSubjectCode(e.target.value.toUpperCase());
                setError("");
              }}
              required
              pattern="^[A-Za-z]{2,10}-\d{2,3}$"
              title="Use format like ENG-02"
              className={`border px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 ${
                error ? "border-red-400" : "border-gray-200"
              }`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              Assign Teacher (optional)
            </label>
            <select
              value={assignedTeacher}
              onChange={(e) => setAssignedTeacher(e.target.value)}
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Select Teacher</option>
              {teacherList.map((t) => (
                <option key={t._id} value={t._id}>
                  {getTeacherOptionLabel(t, subjectsByClass)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button text="Cancel" variant="secondary" size="sm" onClick={onClose} />
            <Button
              text={isEditMode ? "Save Changes" : "Add Subject"}
              variant="primary"
              size="sm"
              type="submit"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubjectModal;
