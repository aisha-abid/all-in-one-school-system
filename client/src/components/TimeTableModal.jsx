import React, { useEffect, useState } from 'react'
import Button from './Button'
import { useDispatch, useSelector } from 'react-redux';
import { clearError, setError } from '../features/academics/TimeTableSlice';
import { getTeacherOptionLabel } from '../utils/teacherOptionLabel';

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const TimeTableModal = ({ onClose, onAdd, editData, onUpdate, defaultDay = "", defaultClassName = "" }) => {
  const dispatch = useDispatch();
  const error = useSelector(state => state.timeTable.error);
  const classes = useSelector(state => state.classes.classes);
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass);
  const teachersList = useSelector(state => state.teachers.list);

  const [form, setForm] = useState({
    className: "",
    subjectName: "",
    teacherName: "",
    day: "",
    startTime: "",
    endTime: "",
    room: "",
    periodNumber: "",
  });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (editData) {
      setForm({
        _id: editData._id,
        className: editData.className || "",
        subjectName: editData.subjectName || "",
        teacherName: editData.teacherName || "",
        day: editData.day || "",
        startTime: editData.startTime || "",
        endTime: editData.endTime || "",
        room: editData.room || "",
        periodNumber: editData.periodNumber || "",
      });
      return;
    }

    setForm({
      className: defaultClassName || "",
      subjectName: "",
      teacherName: "",
      day: defaultDay || "",
      startTime: "",
      endTime: "",
      room: "",
      periodNumber: "",
    });
  }, [defaultClassName, defaultDay, editData]);

  const classData = subjectsByClass.find(
    (cls) => cls.className === form.className
  );
  const subjects = classData?.subjects || [];

  useEffect(() => {
    const selectedSubject = subjects.find((sub) => sub.name === form.subjectName);
    const teacherName =
      selectedSubject?.teacher?.teacherName ||
      selectedSubject?.teacherName ||
      selectedSubject?.teacherAssigned ||
      "";

    if (!editData && teacherName && teacherName !== form.teacherName) {
      setForm((prev) => ({ ...prev, teacherName }));
    }
  }, [editData, form.subjectName, form.teacherName, subjects]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      ...(name === "className" ? { subjectName: "", teacherName: "" } : {}),
      ...(name === "subjectName" ? { teacherName: "" } : {}),
      [name]: name === "periodNumber" ? Number(value) : value,
    }));
  };

  const handleSubmit = () => {
    if (
      !form.className ||
      !form.subjectName ||
      !form.teacherName ||
      !form.day ||
      !form.startTime ||
      !form.endTime ||
      !form.room ||
      !form.periodNumber
    ) {
      dispatch(setError("Please fill all required fields."));
      return;
    }

    if (form.periodNumber < 1) {
      dispatch(setError("Period must be 1 or greater"));
      return;
    }

    if (form.startTime >= form.endTime) {
      dispatch(setError("End time must be after start time"));
      return;
    }

    if (editData) {
      onUpdate(form);
    } else {
      onAdd(form);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[28px] border border-gray-100 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {editData ? "Update Timetable Slot" : "Add Timetable Slot"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Set the class, subject, teacher, timing, and room details.
            </p>
          </div>
          <button onClick={onClose} className="text-xl font-semibold text-gray-400 transition hover:text-gray-700">
            x
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Class</label>
            <select
              name="className"
              value={form.className}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="">Select Class</option>
              {classes?.map((cls) => (
                <option key={cls._id || cls.id} value={cls.name}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700">Subject</label>
            <select
              name="subjectName"
              value={form.subjectName}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="">Select Subject</option>
              {subjects.map((sub) => (
                <option key={sub._id || sub.id} value={sub.name}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Period Number</label>
            <input
              type="number"
              name="periodNumber"
              value={form.periodNumber}
              onChange={handleChange}
              placeholder="1, 2, 3..."
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Teacher</label>
            <select
              name="teacherName"
              value={form.teacherName}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="">Select Teacher</option>
              {teachersList?.map((teacher) => (
                <option key={teacher._id || teacher.id} value={teacher.teacherName}>
                  {getTeacherOptionLabel(teacher, subjectsByClass)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Day</label>
            <select
              name="day"
              value={form.day}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            >
              <option value="">Select Day</option>
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Room</label>
            <input
              type="text"
              name="room"
              value={form.room}
              onChange={handleChange}
              placeholder="Room / hall number"
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">Start Time</label>
            <input
              type="time"
              name="startTime"
              value={form.startTime}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">End Time</label>
            <input
              type="time"
              name="endTime"
              value={form.endTime}
              onChange={handleChange}
              className="w-full rounded-2xl border border-gray-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/25"
            />
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
          <Button text="Cancel" onClick={onClose} variant="secondary" size="sm" />
          <Button
            text={editData ? "Update Slot" : "Save Slot"}
            onClick={handleSubmit}
            variant="primary"
            size="sm"
          />
        </div>
      </div>
    </div>
  )
}

export default TimeTableModal
