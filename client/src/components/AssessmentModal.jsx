import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Button from './Button';
import MonthSelect from './MonthSelect';
import { createAssessment, updateAssessment } from '../features/assessmentThunk';

const AssessmentModal = ({classId,onClose,editData}) => {
    const dispatch=useDispatch();
    const subjectsByClass=useSelector(state=>state.subjects.subjectsByClass
);
const syllabus = useSelector(state => state.syllabus.list);
const terms = useSelector(state => state.term.list);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState(
  editData
    ? { ...editData }
    : {
        subject: "",
        type: "monthly",
        month: "",
        term: "",
        date: "",
        marks: "",
        chapters: [],
        status: "planned",
      }
);

    // Subjects (Class wise)
const subjects = useMemo(() => {
  const classObj = subjectsByClass.find(
    cls => (cls.classId?._id || cls.classId) === classId
  );
  return classObj ? classObj.subjects : [];
}, [subjectsByClass, classId]);


    // Chapters (subject wise)
    const availableChapters = useMemo(() => {
  const syllabusObj = syllabus.find(s => (s.classId?._id || s.classId) === classId);
  const subjectInSyllabus = syllabusObj?.subjects?.find(
    s =>
      (s.subjectName || s.subjectId?.name) === form.subject &&
      (!form.term || s.term === form.term)
  );

  return subjectInSyllabus?.chapters || [];
}, [syllabus, classId, form.subject, form.term]);

const toggleChapter=(chapter)=>{
        setForm(prev=>({
            ...prev,
            chapters:prev.chapters.includes(chapter._id)
            ? prev.chapters.filter(c=> c !== chapter._id)
            : [...prev.chapters,chapter._id],
        }))
    }

   const handleSubmit = async () => {
  setError("");
  if (!form.subject || !form.term || !form.date || form.chapters.length === 0 || !form.marks) {
    setError("Please complete all required fields");
    return;
  }
  if (form.type === "monthly" && !form.month) {
    setError("Please select month for monthly assessment");
    return;
  }
  if (Number(form.marks) <= 0) {
    setError("Total marks must be greater than 0");
    return;
  }

  const payload = {
    ...form,
    status: form.status === "conducted" ? "completed" : form.status,
    classId :String(classId)  // string: "Class 1"
  };

  try {
    setIsSaving(true);
    if (editData) {
      await dispatch(updateAssessment({ id: editData._id, data: payload })).unwrap();
    } else {
      await dispatch(createAssessment(payload)).unwrap();
    }
    onClose();
  } catch (err) {
    setError(typeof err === "string" ? err : err?.message || "Failed to save assessment");
  } finally {
    setIsSaving(false);
  }
};

    useEffect(() => {
  if (editData) {
    setForm(editData);
  }
}, [editData]);
    const handleTypeChange=(type)=>{
        setForm(prev => ({
            ...prev,
            type,
            month:type==="monthly"?prev.month : ""
        }));
    }
    
  return (
    /* Overlay */
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
         {/* Modal Card */}
      <div className=" flex flex-col w-full max-w-xl bg-white rounded-2xl shadow-lg  max-h-[90vh]">

         {/* Header */}
        <div className="flex justify-between items-center border-b pb-3 p-4">
          <h2 className="text-lg font-semibold text-gray-800">
            {editData? "Edit Assessment":"Add Assessment"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ✕
          </button>

          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">


           {/* Subject */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Subject
          </label>
          <select
           className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
    value={form.subject}
    onChange={(e)=> setForm({
        ...form,
        subject:e.target.value,
        chapters:[]
    })}
          >
         <option value="">Select Subject</option>
         {subjects.length=== 0 ?(
            <option disabled>No Subjects found</option>
         ):(
            subjects.map(sub=>(
                <option key={sub._id || sub.id} value={sub.name}>{sub.name}</option>
            ))
         )}
          </select>
        </div>

           {/* Type */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Assessment Type
          </label>
          <select
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            value={form.type}
            onChange={e =>
              handleTypeChange(e.target.value)
            }
          >
            <option value="monthly">Monthly Test</option>
            <option value="mids">Mid Term</option>
            <option value="finals">Final Exam</option>
          </select>
        </div>

        {/* Term */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-1">
            Term
          </label>
          <select
            className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
            value={form.term || ""}
            onChange={e =>
              setForm({ ...form, term: e.target.value, chapters: [] })
            }
          >
            <option value="">Select Term</option>
            {terms.map(term => (
              <option key={term._id} value={term.name}>
                {term.name}
              </option>
            ))}
          </select>
        </div>

        {/* Month */}
        {form.type === "monthly" && (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Month
            </label>
            {form.type==="monthly" && (
                <MonthSelect
                selectedMonth={form.month}
                onMonthChange={(month)=>
                    setForm({...form,month})
                }
                />
            )}
          </div>
        )}


        

        {/* Date & Marks */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Date
            </label>
            <input
              type="date"
              className="w-full border rounded-lg px-3 py-2"
              value={form.date}
              onChange={e =>
                setForm({ ...form, date: e.target.value })
              }
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">
              Total Marks
            </label>
            <input
              type="number"
              placeholder="100"
              className="w-full border rounded-lg px-3 py-2"
              value={form.marks}
              onChange={e =>
                setForm({ ...form, marks: e.target.value })
              }
            />
          </div>
        </div>

        {/* Chapters */}
        <div>
          <label className="block text-sm font-medium text-gray-600 mb-2">
            Select Chapters
          </label>

          <div className="max-h-32 overflow-y-auto border rounded-lg p-3 space-y-2">
            {availableChapters.length === 0 ? (
              <p className="text-sm text-gray-400">
                No chapters available for selected subject/month
              </p>
            ) : (
              availableChapters.map(ch => (
                <label
                  key={ch._id}
                  className="flex items-center gap-2 text-sm text-gray-700"
                >
                  <input
                    type="checkbox"
                    checked={form.chapters.includes(ch._id)}
                    onChange={() => toggleChapter(ch)}
                    className="accent-accent"
                  />
                  {ch.title}
                </label>
              ))
            )}
          </div>
        </div>

        {editData && (
  <div>
    <label className="block text-sm font-medium text-gray-600 mb-1">
      Status
    </label>
    <select
      className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent"
      value={form.status}
      onChange={e =>
        setForm({ ...form, status: e.target.value })
      }
    >
              <option value="planned">Planned</option>
              <option value="completed">Completed</option>
    </select>
  </div>
)}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">{error}</p>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            text="Cancel"
            variant="secondary"
            onClick={onClose}
          />
          <Button
            text={isSaving ? "Saving..." : editData ? "Update" : "Save"}
            onClick={handleSubmit}
          />
        </div>

        </div>
      </div>
    </div>
  )
}

export default AssessmentModal
