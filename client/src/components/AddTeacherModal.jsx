// import React, { useState } from 'react'
// import Button from './Button';
// import { useSelector } from 'react-redux';

// const AddTeacherModal = ({onClose,onAssign}) => {
//     const [assignedTeacher, setAssignedTeacher]=useState("");
//     const [selectedClass,setSelectedClass]=useState("");
//     const teacherList=useSelector(state=>state.teachers.list);
//     const classList=useSelector((state)=>state.classes.classes)

//     const handleSubmit=(e)=>{
//     e.preventDefault();
//     if(!assignedTeacher || !selectedClass) return;
     
//     onAssign({
//       teacherId:assignedTeacher,
//       classId:selectedClass,
//     });
//     onClose();
//     };
//   return (
//     <div className='fixed inset-0 bg-black/10 bg-opacity-40 flex items-center justify-center'>
//         <div className='bg-white p-6 rounded-lg shadow-lg w-96'>
//             <h2 className='text-lg font-semibold mb-4'>Add Class Incharge </h2>
//             <form onSubmit={handleSubmit} className='flex flex-col gap-3'>
             

//              <select
//   className="border p-2 rounded"
//   value={selectedClass}
//   onChange={(e) => setSelectedClass(e.target.value)}
// >
//   <option value="">Select Class</option>
//   {classList.map((cls) => (
//     <option key={cls._id} value={cls._id}>
//       {cls.name}
//     </option>
//   ))}
// </select>   
//               <select className='border p-2 rounded'
//               value={assignedTeacher}
//               onChange={(e)=>setAssignedTeacher(e.target.value)}>
//                 <option value="">
//                  Select Teacher
//                 </option>
//                 {
//                   teacherList.map((t)=>(
//                     <option key={t._id} value={t._id}>
//                       {t.teacherName}
//                     </option>
//                   ))
//                 }
//               </select>
//                  <div className='flex justify-end gap-2 mt-3'>
//                     <Button text="Cancel" variant='secondary' onClick={onClose}/>
//                     <Button text="Add" variant='primary' type="submit"/>
//                  </div>
//             </form>
//         </div>
//     </div>
//   )
// }

// export default AddTeacherModal

import { useEffect, useState } from 'react'
import Button from './Button'
import { useSelector } from 'react-redux'
import { getTeacherOptionLabel } from '../utils/teacherOptionLabel'

const AddTeacherModal = ({ onClose, onAssign, isOpen }) => {
  const [assignedTeacher, setAssignedTeacher] = useState("")
  const [selectedClass,   setSelectedClass]   = useState("")
  const [error,           setError]           = useState("")

  const teacherList = useSelector(state => state.teachers.list)
  const classList   = useSelector(state => state.classes.classes)
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass)

  useEffect(() => {
    if (isOpen) {
      setAssignedTeacher("")
      setSelectedClass("")
      setError("")
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!assignedTeacher || !selectedClass) {
      setError("Please select both class and teacher")
      return
    }
    onAssign({ teacherId: assignedTeacher, classId: selectedClass })
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 space-y-4">

        <h2 className="text-base font-bold text-gray-800">Assign Class Incharge</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Class</label>
            <select
              value={selectedClass}
              onChange={e => { setSelectedClass(e.target.value); setError("") }}
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Select Class</option>
              {classList.map(cls => (
                <option key={cls._id} value={cls._id}>{cls.name}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Teacher</label>
            <select
              value={assignedTeacher}
              onChange={e => { setAssignedTeacher(e.target.value); setError("") }}
              className="border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
            >
              <option value="">Select Teacher</option>
              {teacherList.map(t => (
                <option key={t._id} value={t._id}>{getTeacherOptionLabel(t, subjectsByClass)}</option>
              ))}
            </select>
          </div>

          {classList.length === 0 && <p className="text-xs text-amber-600">Create a class first.</p>}
          {teacherList.length === 0 && <p className="text-xs text-amber-600">Add teachers first to assign an incharge.</p>}

          {error && <p className="text-red-500 text-xs">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button text="Cancel" variant="secondary" size="sm" onClick={onClose} />
            <Button text="Assign" variant="primary" size="sm" type="submit" />
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddTeacherModal
