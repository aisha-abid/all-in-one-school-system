// import React, { useEffect, useState } from 'react'
// import { useDispatch, useSelector } from 'react-redux'
// import { addPlan } from '../features/academicThunk'

// const AddPlanModal = ({ onClose }) => {
//   const dispatch = useDispatch()

//   const classes = useSelector(state => state.classes.classes)
//   const subjectsByClass = useSelector(state => state.subjects.subjectsByClass)
//   const syllabus = useSelector(state => state.syllabus.list)
//   const terms = useSelector(state => state.term.list)

//   const [selectedClass, setSelectedClass] = useState("")
//   const [selectedSubject, setSelectedSubject] = useState("")
//   const [selectedTerm, setSelectedTerm] = useState("")

//   const [form, setForm] = useState({
//     month: "",
//     chapter: "",
//     teacher: "",
//     status: "Pending",
//   })

//   const classSubjects = subjectsByClass.find(
//     c => c.classId === selectedClass || c.classId?._id === selectedClass
//   )
//   const subjectList = classSubjects?.subjects || []
//   const subjectRecord = subjectList.find(
//     s => (s._id || s.id) === selectedSubject
//   )

//   const syllabusForClass = syllabus.find(
//     s => s.classId?._id === selectedClass || s.classId === selectedClass
//   )
//   const subjectInSyllabus = syllabusForClass?.subjects?.find(
//     s => (s.subjectId?._id || s.subjectId) === selectedSubject
//   )
//   const termList = subjectInSyllabus?.term
//     ? [subjectInSyllabus.term]
//     : terms.map(t => t.name)
//   const chapters =
//     subjectInSyllabus && (!selectedTerm || selectedTerm === subjectInSyllabus.term)
//       ? subjectInSyllabus.chapters || []
//       : []

//   const selectedTermRecord = terms.find(t => t.name === selectedTerm)
//   const monthsToShow = selectedTermRecord?.months?.length
//     ? selectedTermRecord.months
//     : ["January","February","March","April","May","June","July","August","September","October","November","December"]

//   useEffect(() => {
//     if (subjectRecord) {
//       const teacherName =
//         subjectRecord.teacher?.teacherName ||
//         subjectRecord.teacherName ||
//         subjectRecord.teacher ||
//         subjectRecord.teacherAssigned ||
//         ""
//       setForm(prev => ({
//         ...prev,
//         teacher: teacherName
//       }))
//     }
//   }, [subjectRecord])

//   const handleSubmit = () => {
//     dispatch(addPlan({
//       classId: selectedClass,
//       subjectId: selectedSubject,
//       term: selectedTerm,
//       ...form
//     }))
//     onClose()
//   }

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
//       <div className="bg-white w-[420px] p-6 rounded-xl shadow-lg">

//         <h2 className="text-xl font-semibold mb-4">Add Academic Plan</h2>

//         <div className="flex flex-col gap-3">

//           <select
//             value={selectedClass}
//             onChange={e => {
//               const v = e.target.value
//               setSelectedClass(v)
//               setSelectedSubject("")
//               setSelectedTerm("")
//               setForm(prev => ({ ...prev, month: "", chapter: "" }))
//             }}
//           >
//             <option value="">Select Class</option>
//             {classes.map(c => (
//               <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
//             ))}
//           </select>

//           <select
//             value={selectedSubject}
//             onChange={e => {
//               const v = e.target.value
//               setSelectedSubject(v)
//               setSelectedTerm("")
//               setForm(prev => ({ ...prev, month: "", chapter: "" }))
//             }}
//           >
//             <option value="">Select Subject</option>
//             {subjectList.map(sub => (
//               <option key={sub._id || sub.id} value={sub._id || sub.id}>{sub.name}</option>
//             ))}
//           </select>

//           <select
//             value={selectedTerm}
//             onChange={e => {
//               setSelectedTerm(e.target.value)
//               setForm(prev => ({ ...prev, month: "" }))
//             }}
//           >
//             <option value="">Select Term</option>
//             {termList.map(t => (
//               <option key={t} value={t}>{t}</option>
//             ))}
//           </select>

//           <select
//             value={form.month}
//             onChange={e => setForm({ ...form, month: e.target.value })}
//             disabled={!selectedTerm}
//           >
//             <option value="">Select Month</option>
//             {monthsToShow.map(month => (
//               <option key={month} value={month}>{month}</option>
//             ))}
//           </select>

//           <select
//             value={form.chapter}
//             onChange={e => setForm({ ...form, chapter: e.target.value })}
//           >
//             <option value="">Select Chapter</option>
//             {chapters.map(c => (
//               <option key={c._id} value={c.title}>{c.title}</option>
//             ))}
//           </select>

//           <input
//             className="border rounded-lg p-2"
//             value={form.teacher}
//             readOnly
//           />

//           <select
//             value={form.status}
//             onChange={e => setForm({ ...form, status: e.target.value })}
//           >
//             <option>Pending</option>
//             <option>In Progress</option>
//             <option>Completed</option>
//           </select>

//         </div>

//         <div className="flex justify-end gap-3 mt-5">
//           <button onClick={onClose} className="border px-4 py-2 rounded-lg">
//             Cancel
//           </button>
//           <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded-lg">
//             Save
//           </button>
//         </div>

//       </div>
//     </div>
//   )
// }

// export default AddPlanModal
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addPlan, updatePlan } from '../features/academicThunk'
import { fetchTerms } from '../features/termThunk'
import Button from '../components/Button'

const AddPlanModal = ({ onClose, editData = null }) => {
  const dispatch = useDispatch()

  const classes = useSelector(state => state.classes.classes)
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass)
  const syllabus = useSelector(state => state.syllabus.list)
  const terms = useSelector(state => state.term.list) // All terms from backend
  const plans = useSelector(state => state.academicPlan.plans)

  const [selectedClass, setSelectedClass] = useState("")
  const [selectedSubject, setSelectedSubject] = useState("")
  const [selectedTerm, setSelectedTerm] = useState("")

  const [form, setForm] = useState({
    month: "",
    chapter: "",
    teacher: "",
    status: "Pending",
  })

  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitError, setSubmitError] = useState("")

  // ========== FETCH TERMS ON MOUNT ==========
  useEffect(() => {
    dispatch(fetchTerms());
  }, [dispatch]);

  // ========== PRE-FILL FORM WHEN EDITING ==========
  useEffect(() => {
    if (editData) {
      setSelectedClass(editData.classId?._id || editData.classId || "");
      setSelectedSubject(editData.subjectId?._id || editData.subjectId || "");
      setSelectedTerm(editData.term || "");
      setForm({
        month: editData.month || "",
        chapter: editData.chapter || "",
        teacher: editData.teacher || "",
        status: editData.status || "Pending",
      });
    }
  }, [editData]);

  const classSubjects = subjectsByClass.find(
    c => c.classId === selectedClass || c.classId?._id === selectedClass
  )
  const subjectList = classSubjects?.subjects || []
  const subjectRecord = subjectList.find(
    s => (s._id || s.id) === selectedSubject
  )

  const syllabusForClass = syllabus.find(
    s => s.classId?._id === selectedClass || s.classId === selectedClass
  )
  const subjectSyllabusEntries = (syllabusForClass?.subjects || []).filter(
    s => (s.subjectId?._id || s.subjectId) === selectedSubject
  )

  const termList = subjectSyllabusEntries.length > 0
    ? [...new Set(
        subjectSyllabusEntries
          .map((entry) => (entry.term || "").trim())
          .filter(Boolean)
      )]
    : terms
        .map((t) => (t.name || "").trim())
        .filter(Boolean)

  const selectedEntryByTerm = subjectSyllabusEntries.find(
    s => (s.term || "").trim().toLowerCase() === selectedTerm.trim().toLowerCase()
  )
  const subjectInSyllabus = selectedEntryByTerm || subjectSyllabusEntries[0]
  const chapters = subjectInSyllabus?.chapters || []

  const selectedTermRecord = terms.find(t => t.name === selectedTerm)
  const monthsToShow = selectedTermRecord?.months?.length
    ? selectedTermRecord.months
    : ["January","February","March","April","May","June","July","August","September","October","November","December"]

  // ========== AUTO-FILL TEACHER ==========
  useEffect(() => {
    if (!editData) {
      const teacherName =
        subjectRecord?.teacher?.teacherName ||
        subjectRecord?.teacherName ||
        subjectRecord?.teacher ||
        subjectRecord?.teacherAssigned ||
        ""
      setForm(prev => ({
        ...prev,
        teacher: teacherName
      }))
    }
  }, [subjectRecord, editData])

  useEffect(() => {
    if (selectedTerm && !termList.includes(selectedTerm)) {
      setSelectedTerm("");
      setForm((prev) => ({ ...prev, month: "" }));
    }
  }, [selectedTerm, termList]);

  // ========== VALIDATION ==========
  const validateField = (name, value) => {
    switch(name) {
      case 'class':
        return !value ? 'Please select a class' : '';
      case 'subject':
        return !value ? 'Please select a subject' : '';
      case 'term':
        return !value ? 'Please select a term' : '';
      case 'month':
        return !value ? 'Please select a month' : '';
      case 'chapter':
        return !value ? 'Please select a chapter' : '';
      case 'teacher':
        return !value ? 'Assign a teacher to this subject first' : '';
      default:
        return '';
    }
  }

  const validateForm = () => {
    const newErrors = {
      class: validateField('class', selectedClass),
      subject: validateField('subject', selectedSubject),
      term: validateField('term', selectedTerm),
      month: validateField('month', form.month),
      chapter: validateField('chapter', form.chapter),
      teacher: validateField('teacher', form.teacher),
    }
    setErrors(newErrors)
    return !Object.values(newErrors).some(error => error)
  }

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }))
    
    let value;
    if (field === 'class') value = selectedClass;
    else if (field === 'subject') value = selectedSubject;
    else if (field === 'term') value = selectedTerm;
    else if (field === 'month') value = form.month;
    else if (field === 'chapter') value = form.chapter;
    else if (field === 'teacher') value = form.teacher;
    
    setErrors(prev => ({ ...prev, [field]: validateField(field, value) }))
  }

  const handleSubmit = async () => {
    setTouched({
      class: true,
      subject: true,
      term: true,
      month: true,
      chapter: true,
      teacher: true
    })

    if (!validateForm()) {
      return;
    }

    const duplicatePlan = plans.find((plan) => {
      const planId = plan._id;
      const planClassId = plan.classId?._id || plan.classId;
      const planSubjectId = plan.subjectId?._id || plan.subjectId;
      const samePlan =
        planClassId === selectedClass &&
        planSubjectId === selectedSubject &&
        (plan.term || "").trim().toLowerCase() === selectedTerm.trim().toLowerCase() &&
        (plan.chapter || "").trim().toLowerCase() === form.chapter.trim().toLowerCase();
      const notCurrentEditing = !editData || planId !== editData._id;
      return samePlan && notCurrentEditing;
    });

    if (duplicatePlan) {
      const msg = duplicatePlan.status === "Completed"
        ? "This chapter plan is already completed."
        : "This chapter is already planned.";
      setSubmitError(msg);
      setErrors(prev => ({ ...prev, chapter: msg }));
      return;
    }

    setSubmitError("");

    const payload = {
      classId: selectedClass,
      subjectId: selectedSubject,
      term: selectedTerm,
      ...form
    };

    try {
      if (editData) {
        await dispatch(updatePlan({ id: editData._id, ...payload })).unwrap();
      } else {
        await dispatch(addPlan(payload)).unwrap();
      }
      onClose();
    } catch (err) {
      setSubmitError(typeof err === "string" ? err : err?.message || "Failed to save plan");
    }
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white w-[500px] max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl">
        
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r bg-primary text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-xl font-semibold">
            {editData ? "Edit Academic Plan" : "Create Academic Plan"}
          </h2>
          <p className="text-blue-100 text-sm mt-1">
            Plan your monthly syllabus coverage to track academic progress
          </p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">

          {/* Class Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Class <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                touched.class && errors.class ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              value={selectedClass}
              onChange={e => {
                const v = e.target.value
                setSelectedClass(v)
                setSelectedSubject("")
                setSelectedTerm("")
                setForm(prev => ({ ...prev, month: "", chapter: "" }))
                setErrors(prev => ({ ...prev, class: validateField('class', v) }))
              }}
              onBlur={() => handleBlur('class')}
            >
              <option value="">-- Select Class --</option>
              {classes.map(c => (
                <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
              ))}
            </select>
            {touched.class && errors.class && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.class}
              </p>
            )}
          </div>

          {/* Subject Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Subject <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                touched.subject && errors.subject ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              value={selectedSubject}
              onChange={e => {
                const v = e.target.value
                setSelectedSubject(v)
                setSelectedTerm("")
                setForm(prev => ({ ...prev, month: "", chapter: "", teacher: "" }))
                setErrors(prev => ({ ...prev, subject: validateField('subject', v) }))
              }}
              onBlur={() => handleBlur('subject')}
              disabled={!selectedClass}
            >
              <option value="">-- Select Subject --</option>
              {subjectList.map(sub => (
                <option key={sub._id || sub.id} value={sub._id || sub.id}>{sub.name}</option>
              ))}
            </select>
            {touched.subject && errors.subject && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.subject}
              </p>
            )}
            {!selectedClass && (
              <p className="text-gray-500 text-xs mt-1">Select a class first</p>
            )}
          </div>

          {/* Term Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Term <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                touched.term && errors.term ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              value={selectedTerm}
              onChange={e => {
                const v = e.target.value
                setSelectedTerm(v)
                setForm(prev => ({ ...prev, month: "" }))
                setErrors(prev => ({ ...prev, term: validateField('term', v) }))
              }}
              onBlur={() => handleBlur('term')}
              disabled={!selectedSubject}
            >
              <option value="">-- Select Term --</option>
              {termList.map((t, index) => (
                <option key={`${t}-${index}`} value={t}>{t}</option>
              ))}
            </select>
            {touched.term && errors.term && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.term}
              </p>
            )}
            {!selectedSubject && (
              <p className="text-gray-500 text-xs mt-1">Select a subject first</p>
            )}
            {selectedSubject && termList.length === 0 && (
              <p className="text-amber-600 text-xs mt-1 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                ⚠️ No terms available. Please create terms first.
              </p>
            )}
          </div>

          {/* Month Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Target Month <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                touched.month && errors.month ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              value={form.month}
              onChange={e => {
                const v = e.target.value
                setForm({ ...form, month: v })
                setErrors(prev => ({ ...prev, month: validateField('month', v) }))
              }}
              onBlur={() => handleBlur('month')}
              disabled={!selectedTerm}
            >
              <option value="">-- Select Month --</option>
              {monthsToShow.map(month => (
                <option key={month} value={month}>{month}</option>
              ))}
            </select>
            {touched.month && errors.month && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.month}
              </p>
            )}
            {!selectedTerm && (
              <p className="text-gray-500 text-xs mt-1">Select a term first</p>
            )}
          </div>

          {/* Chapter Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Chapter to Cover <span className="text-red-500">*</span>
            </label>
            <select
              className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                touched.chapter && errors.chapter ? 'border-red-500 bg-red-50' : 'border-gray-300'
              }`}
              value={form.chapter}
              onChange={e => {
                const v = e.target.value
                setForm({ ...form, chapter: v })
                setErrors(prev => ({ ...prev, chapter: validateField('chapter', v) }))
              }}
              onBlur={() => handleBlur('chapter')}
              disabled={!selectedSubject}
            >
              <option value="">-- Select Chapter --</option>
              {chapters.map(c => (
                <option key={c._id} value={c.title}>{c.title}</option>
              ))}
            </select>
            {touched.chapter && errors.chapter && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.chapter}
              </p>
            )}
            {chapters.length === 0 && selectedSubject && (
              <p className="text-amber-600 text-xs mt-1 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                ⚠️ No chapters found in syllabus for this subject
              </p>
            )}
          </div>

          {/* Assigned Teacher (Read-only) */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Assigned Teacher
            </label>
            <div className="relative">
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 bg-gray-50 text-gray-700"
                value={form.teacher || "Not assigned"}
                readOnly
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
            </div>
            <p className="text-gray-500 text-xs mt-1">Auto-assigned from subject configuration</p>
            {touched.teacher && errors.teacher && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                </svg>
                {errors.teacher}
              </p>
            )}
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Current Status
            </label>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          {submitError && (
            <p className="text-sm text-red-600">{submitError}</p>
          )}

        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 border-t flex justify-between items-center rounded-b-lg">
          <p className="text-xs text-gray-500">
            <span className="text-red-500">*</span> Required fields
          </p>
          <div className="flex gap-3">
            <Button 
              text="Cancel"
              variant="secondary"
              onClick={onClose}
            />
            <Button 
              text={editData ? "Update Plan" : "Create Plan"}
              variant="primary"
              onClick={handleSubmit}
            />
          </div>
        </div>

      </div>
    </div>
  )
}

export default AddPlanModal
