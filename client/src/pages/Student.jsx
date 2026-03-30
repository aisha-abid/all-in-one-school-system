// import React, {useEffect, useState } from 'react'
// import HeadingNav from '../components/HeadingNav'
// import Search from '../components/Search'
// import ClassSelect from '../components/ClassSelect';
// import Button from '../components/Button';
// import { FaEdit, FaEye, FaTrash } from "react-icons/fa";
// import { useNavigate } from 'react-router-dom';
// import { useDispatch, useSelector } from 'react-redux';
// import { clearEditingStudent, setEditingStudent } from '../features/students/StudentSlice';
// import { deleteStudent, fetchStudents } from '../features/studentThunk';

// const Student = () => {
//   const dispatch=useDispatch();
//   const navigate=useNavigate();
//   const students=useSelector((state)=>state.students.list);
//   const [searchTerm, setSearchTerm]=useState("");
//   const [selectedClass, setSelectedClass]=useState("");

//   useEffect(() => {
//   dispatch(fetchStudents());
// }, [dispatch]);

  

//   const handleEdit=(student)=>{
//    dispatch(setEditingStudent(student));
//    navigate("/admin/addStudent");
//   }
//   const handleDelete=(id)=>{
//     if (window.confirm("Are you sure you want to delete this Student?")) {
//   dispatch(deleteStudent(id))
//     }
//   }
//   const filteredStudents = students.filter((s) => {
//   // ❌ invalid record block
//   if (!s.studentName || !s.studentClass) return false;

//   const name = s.studentName.toLowerCase();
//   const parent = s.parentName ? s.parentName.toLowerCase() : "";

//   const matchesSearch =
//     name.includes(searchTerm.toLowerCase()) ||
//     parent.includes(searchTerm.toLowerCase());

//   const matchesClass =
//     selectedClass === "" || s.studentClass?._id === selectedClass;

//   return matchesSearch && matchesClass;
// });


//   return (
//     <>
//     <div className='flex flex-col gap-3'>
//     <HeadingNav text="Student Management" className="sticky"/>
//     <div className='flex flex-col  md:flex-row gap-2'>
//     <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} placeholder="Search Student.."/>
//     <ClassSelect selectedClass={selectedClass} onClassChange={setSelectedClass}/>
//     <Button text="Add new"
//      onClick={()=>{ 
//        dispatch(clearEditingStudent());
//        navigate("/admin/addStudent")}
//      }
//        />
//     </div>
//     <div className="mt-5 overflow-x-auto">
//             <table className="min-w-full border border-gray-300 rounded-xl shadow-sm">
//               <thead className="bg-gray-100 text-left">
//                 <tr>
//                   <th className="p-3 border text-center ">Roll no.</th>
//                   <th className="p-3 border text-center">Image</th>
//                   <th className="p-3 border text-center">Name</th>
//                   <th className="p-3 border text-center">Parent</th>
//                   <th className="p-3 border text-center">Class</th>
//                    <th className="p-3 border text-center">Contact</th>
//                   <th className="p-3 border text-center">Actions</th>
//                 </tr>
//               </thead>
    
//               <tbody>
//                 {filteredStudents.length > 0 ? (
//                   filteredStudents.map((s, index) => (
//                     <tr key={index} className="hover:bg-gray-50 transition">
//                       <td className="p-3 border text-center">{s.rollNumber}</td>
                      
//                       <td className="p-3 border text-center">
//                         {s.image &&
//                         <img
//                             src={s.image}
//                             alt="student"
//                             className="w-12 h-12 rounded-full object-cover mx-auto"
//                           />
//                         }
//                       </td>
//                       <td className="p-3 border text-center">{s.studentName}</td>
//                       <td className="p-3 border text-center">{s.parentName}</td>
//                       <td className="p-3 border text-center">{s.studentClass.name}</td>
//                       <td className="p-3 border text-center">{s.contact}</td>
//                       <td className="p-3 border text-center">
//                         <div className='flex gap-1 items-center justify-center'>
//                        <button 
//                        onClick={()=>handleEdit(s)}
//                          className="w-8 h-8 flex items-center justify-center bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg shadow-sm transition"> <FaEdit size={14}/></button>
    
//                         <button 
//                         onClick={()=>handleDelete(s._id)}
//                         className="w-8 h-8 flex items-center justify-center bg-orange-500 hover:bg-amber-600 text-white rounded-lg shadow-sm transition"><FaTrash size={14}/>
//                          </button>
//                        <button 
//                       className="w-8 h-8 flex items-center justify-center bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg shadow-sm transition"> <FaEye size={14}/></button>
//                       </div>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="8" className="p-4 text-center text-gray-500">
//                       No Students Added Yet...
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//             </div>
            
//   </div>
//     </>
//   )
// }

// export default Student
import React, { useEffect, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Search from '../components/Search'
import ClassSelect from '../components/ClassSelect'
import Button from '../components/Button'
import Table from '../components/Table'
import DeleteModal from '../components/DeleteModal'
import { FaEdit, FaEye, FaTrash } from "react-icons/fa"
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { clearEditingStudent, setEditingStudent } from '../features/students/StudentSlice'
import { deleteStudent, fetchStudents, promoteStudentsByClass, updateStudent } from '../features/studentThunk'
import useDeleteModal from '../hooks/useDeleteModal'
import { fetchClasses } from '../features/classThunks'
import { toast } from 'react-toastify'

const formatDate = (value) => {
  if (!value) return "-"
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toISOString().split("T")[0]
}

const formatCurrency = (value) => `Rs ${Number(value || 0).toLocaleString()}`
const formatMonthYear = (month, year) => (month && year ? `${month} ${year}` : "Not available")

const getFeeStatusMeta = (status) => {
  if (status === "paid") return { label: "Clear", tone: "text-emerald-700" }
  if (status === "unpaid") return { label: "Pending", tone: "text-red-600" }
  if (status === "not-generated") return { label: "Not generated", tone: "text-amber-600" }
  return { label: "No record", tone: "text-gray-600" }
}

const Student = () => {
  const dispatch   = useDispatch()
  const navigate   = useNavigate()
  const students   = useSelector(state => state.students.list)
  const loading    = useSelector(state => state.students.loading)
  const classes    = useSelector(state => state.classes.classes)
  const user       = useSelector(state => state.auth.user)
  const basePath = user?.role === "principal" ? "/admin" : "/assistant"

  const [searchTerm,     setSearchTerm]     = useState("")
  const [selectedClass,  setSelectedClass]  = useState("")
  const [targetClass,    setTargetClass]    = useState("")
  const [viewStudent,    setViewStudent]    = useState(null) // for view modal
  const [withdrawalReason, setWithdrawalReason] = useState("")

  // ── Delete modal hook ────────────────────────────────────────────────
  const { openDeleteModal, handleDeleteClick, confirmDelete, closeDeleteModal } =
    useDeleteModal((id) => dispatch(deleteStudent(id)))

  useEffect(() => {
    dispatch(fetchStudents())
    dispatch(fetchClasses())
  }, [dispatch])

  useEffect(() => {
    if (!viewStudent) setWithdrawalReason("")
  }, [viewStudent])

  const refreshStudents = () => dispatch(fetchStudents())

  const handleStatusChange = async (student, nextStatus) => {
    if (nextStatus === "withdrawn" && !withdrawalReason.trim()) {
      toast.error("Withdrawal reason is required")
      return
    }

    try {
      await dispatch(
        updateStudent({
          id: student._id,
          payload: {
            status: nextStatus,
            withdrawalReason: nextStatus === "withdrawn" ? withdrawalReason.trim() : "",
          },
        })
      ).unwrap()
      toast.success(nextStatus === "withdrawn" ? "Student withdrawn successfully" : "Student reactivated successfully")
      setViewStudent(null)
      setWithdrawalReason("")
      refreshStudents()
    } catch (error) {
      toast.error(error || "Failed to update student status")
    }
  }

  const handlePromoteStudent = async (studentId, nextClassId) => {
    if (!nextClassId) {
      toast.error("Please select target class")
      return
    }

    try {
      await dispatch(updateStudent({ id: studentId, payload: { studentClass: nextClassId } })).unwrap()
      toast.success("Student promoted successfully")
      setViewStudent(null)
      refreshStudents()
    } catch (error) {
      toast.error(error || "Failed to promote student")
    }
  }

  const handlePromoteClass = async () => {
    if (!selectedClass || !targetClass) {
      toast.error("Select current and target class first")
      return
    }

    try {
      const response = await dispatch(
        promoteStudentsByClass({ currentClassId: selectedClass, targetClassId: targetClass })
      ).unwrap()
      toast.success(response?.message || "Students promoted successfully")
      setTargetClass("")
      refreshStudents()
    } catch (error) {
      toast.error(error || "Failed to promote class")
    }
  }

  // ── Filtered list ────────────────────────────────────────────────────
  const filteredStudents = students.filter(s => {
    if (!s.studentName || !s.studentClass) return false
    const name   = s.studentName.toLowerCase()
    const parent = s.parentName?.toLowerCase() || ""
    const matchesSearch  = name.includes(searchTerm.toLowerCase()) ||
                           parent.includes(searchTerm.toLowerCase())
    const matchesClass   = !selectedClass || s.studentClass?._id === selectedClass
    return matchesSearch && matchesClass
  })

  // ── Table columns ────────────────────────────────────────────────────
  const columns = [
    {
      header: "Roll No.",
      accessor: row => (
        <span className="font-semibold text-gray-700">#{row.rollNumber}</span>
      )
    },
    {
      header: "Student",
      accessor: row => (
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
            {row.studentName?.charAt(0)?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-800 truncate">{row.studentName}</p>
            <p className="text-xs text-gray-400 truncate">{row.email || "—"}</p>
          </div>
        </div>
      )
    },
    {
      header: "Parent",
      accessor: row => (
        <div className="min-w-[180px]">
          <p className="text-gray-700">{row.parentName || "—"}</p>
          <p className="text-xs text-gray-400">{row.contact || ""}</p>
        </div>
      )
    },
    {
      header: "Class",
      accessor: row => (
        <span className="whitespace-nowrap px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded-full">
          {row.studentClass?.name || "—"}
        </span>
      )
    },
    {
      header: "Gender",
      accessor: row => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize
          ${row.gender === "female" ? "bg-pink-50 text-pink-600" : "bg-indigo-50 text-indigo-600"}`}>
          {row.gender || "—"}
        </span>
      )
    },
    {
      header: "Status",
      accessor: row => (
        <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
          row.status === "withdrawn" ? "bg-red-50 text-red-600" : "bg-emerald-50 text-emerald-700"
        }`}>
          {row.status || "active"}
        </span>
      )
    },
    {
      header: "Actions",
      accessor: row => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          {/* View */}
          <button
            onClick={() => setViewStudent(row)}
            title="View"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition"
          >
            <FaEye size={13} />
          </button>
          {/* Edit */}
          <button
            onClick={() => {
              dispatch(setEditingStudent(row))
              navigate(`${basePath}/addStudent`)
            }}
            title="Edit"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition"
          >
            <FaEdit size={13} />
          </button>
          <button
            onClick={() => handleDeleteClick(row._id)}
            title="Delete"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition"
          >
            <FaTrash size={13} />
          </button>
        </div>
      )
    }
  ]

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text="Student Management" />

      {/* ── Top bar ── */}
      <div className="flex flex-col sm:flex-row gap-2 px-1">
        <Search
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search by name or parent..."
        />
        <ClassSelect selectedClass={selectedClass} onClassChange={setSelectedClass} />
        <ClassSelect
          selectedClass={targetClass}
          onClassChange={setTargetClass}
          placeholder="Promote To"
          disabled={!selectedClass}
        />
        <Button
          text="Promote Class"
          variant="ghost"
          disabled={!selectedClass || !targetClass || selectedClass === targetClass}
          onClick={handlePromoteClass}
        />
        <Button
          text="+ Add Student"
          onClick={() => {
            dispatch(clearEditingStudent())
            navigate(`${basePath}/addStudent`)
          }}
        />
      </div>

      {/* ── Stats row ── */}
      <div className="flex gap-3 px-1 flex-wrap">
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-blue-400 font-medium">Total Students</span>
          <p className="text-xl font-bold text-blue-700">{students.length}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-green-400 font-medium">Filtered</span>
          <p className="text-xl font-bold text-green-700">{filteredStudents.length}</p>
        </div>
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-emerald-500 font-medium">Active</span>
          <p className="text-xl font-bold text-emerald-700">{students.filter(student => student.status !== "withdrawn").length}</p>
        </div>
        <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-red-400 font-medium">Withdrawn</span>
          <p className="text-xl font-bold text-red-700">{students.filter(student => student.status === "withdrawn").length}</p>
        </div>
      </div>

      {/* ── Table ── */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Loading students...</p>
          </div>
        </div>
      ) : (
        <div className="px-1">
          <div className="hidden md:block">
            <Table columns={columns} data={filteredStudents} />
          </div>

          <div className="space-y-3 md:hidden">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <div key={student._id} className="app-panel p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-bold text-primary">
                        {student.studentName?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-secondary">{student.studentName}</p>
                        <p className="text-xs text-secondary/55">
                          Roll #{student.rollNumber || "-"} • {student.studentClass?.name || "-"}
                        </p>
                      </div>
                    </div>
                    <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${
                      student.status === "withdrawn"
                        ? "bg-red-50 text-red-600"
                        : "bg-emerald-50 text-emerald-700"
                    }`}>
                      {student.status || "active"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-xl bg-light px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary/45">Parent</p>
                      <p className="mt-1 text-secondary">{student.parentName || "-"}</p>
                    </div>
                    <div className="rounded-xl bg-light px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary/45">Contact</p>
                      <p className="mt-1 text-secondary">{student.contact || "-"}</p>
                    </div>
                    <div className="rounded-xl bg-light px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary/45">Gender</p>
                      <p className="mt-1 capitalize text-secondary">{student.gender || "-"}</p>
                    </div>
                    <div className="rounded-xl bg-light px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-secondary/45">Email</p>
                      <p className="mt-1 truncate text-secondary">{student.email || "-"}</p>
                    </div>
                    <div className="rounded-xl bg-blue-50 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-500">Attendance</p>
                      <p className="mt-1 text-blue-800">
                        {student.profileSummary?.attendance?.present || 0} present / {student.profileSummary?.attendance?.missedDays || 0} missed
                      </p>
                    </div>
                    <div className="rounded-xl bg-amber-50 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-500">Tests</p>
                      <p className="mt-1 text-amber-800">
                        {student.profileSummary?.academics?.testsTaken || 0} taken / {student.profileSummary?.academics?.testsMissed || 0} missed
                      </p>
                    </div>
                    <div className="rounded-xl bg-emerald-50 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-500">Fee Due</p>
                      <p className="mt-1 text-emerald-800">{formatCurrency(student.profileSummary?.fees?.totalUnpaidAmount)}</p>
                    </div>
                    <div className="rounded-xl bg-fuchsia-50 px-3 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-fuchsia-500">Stationery</p>
                      <p className="mt-1 text-fuchsia-800">{formatCurrency(student.profileSummary?.stationery?.totalSpent)}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => setViewStudent(student)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition hover:bg-indigo-100"
                      title="View"
                    >
                      <FaEye size={13} />
                    </button>
                    <button
                      onClick={() => {
                        dispatch(setEditingStudent(student))
                        navigate(`${basePath}/addStudent`)
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition hover:bg-blue-100"
                      title="Edit"
                    >
                      <FaEdit size={13} />
                    </button>
                    <button
                      onClick={() => handleDeleteClick(student._id)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 transition hover:bg-red-100"
                      title="Delete"
                    >
                      <FaTrash size={13} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="app-panel p-8 text-center text-sm text-secondary/55">
                No students found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Delete Modal ── */}
      <DeleteModal
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        message="Are you sure you want to delete this student? This action cannot be undone."
        isOpen={openDeleteModal}
      />

      {/* ── View Student Modal ── */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="flex min-h-full items-center justify-center py-4">
          <div className="bg-white rounded-2xl w-full max-w-5xl shadow-xl overflow-hidden max-h-[calc(100vh-2rem)] overflow-y-auto">

            <div className="bg-primary px-6 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-2xl">
                    {viewStudent.studentName?.charAt(0)?.toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-xl">{viewStudent.studentName}</h2>
                    <p className="text-white/70 text-sm">Roll #{viewStudent.rollNumber || "-"} • {viewStudent.studentId || "-"}</p>
                    <p className="text-white/70 text-sm">{viewStudent.studentClass?.name || "-"}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-white">
                    <p className="text-[11px] uppercase tracking-wide text-white/70">Attendance</p>
                    <p className="mt-1 text-lg font-bold">{viewStudent.profileSummary?.attendance?.percentage || 0}%</p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-white">
                    <p className="text-[11px] uppercase tracking-wide text-white/70">Test Average</p>
                    <p className="mt-1 text-lg font-bold">{viewStudent.profileSummary?.academics?.averagePercentage || 0}%</p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-white">
                    <p className="text-[11px] uppercase tracking-wide text-white/70">Current Fee</p>
                    <p className="mt-1 text-lg font-bold">
                      {getFeeStatusMeta(viewStudent.profileSummary?.fees?.currentMonthStatus).label}
                    </p>
                  </div>
                  <div className="rounded-xl bg-white/10 px-3 py-2 text-white">
                    <p className="text-[11px] uppercase tracking-wide text-white/70">Stationery</p>
                    <p className="mt-1 text-lg font-bold">{formatCurrency(viewStudent.profileSummary?.stationery?.totalSpent)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Info grid */}
            <div className="p-6 grid grid-cols-2 gap-4">
              {[
                { label: "Gender",         value: viewStudent.gender },
                { label: "Admission Date", value: viewStudent.admissionDate?.split("T")[0] },
                { label: "Parent Name",    value: viewStudent.parentName },
                { label: "Contact",        value: viewStudent.contact },
                { label: "Email",          value: viewStudent.email },
                { label: "Status",         value: viewStudent.status },
                { label: "Address",        value: viewStudent.address },
                { label: "Withdrawal Date", value: viewStudent.withdrawalDate },
                { label: "Withdrawal Reason", value: viewStudent.withdrawalReason },
              ].map(({ label, value }) => (
                <div key={label} className={label === "Address" || label === "Withdrawal Reason" ? "col-span-2" : ""}>
                  <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide">{label}</p>
                  <p className="text-sm text-gray-800 mt-0.5 capitalize">{value || "—"}</p>
                </div>
              ))}
            </div>

            <div className="px-6 pb-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Parent Summary</p>
            </div>

            <div className="px-6 pb-2 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-400">Attendance</p>
                <p className="text-sm font-bold text-blue-700 mt-1">{viewStudent.profileSummary?.attendance?.percentage || 0}%</p>
                <p className="text-xs text-blue-500 mt-1">
                  {viewStudent.profileSummary?.attendance?.present || 0} present, {viewStudent.profileSummary?.attendance?.absent || 0} absent, {viewStudent.profileSummary?.attendance?.leave || 0} leave
                </p>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-500">Performance</p>
                <p className="text-sm font-bold text-emerald-700 mt-1">
                  {viewStudent.profileSummary?.academics?.averagePercentage || 0}%
                </p>
                <p className="text-xs text-emerald-600 mt-1">
                  {viewStudent.profileSummary?.academics?.totalObtained || 0} / {viewStudent.profileSummary?.academics?.totalPossible || 0} total marks
                </p>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-500">Tests</p>
                <p className="text-sm font-bold text-amber-700 mt-1">
                  {viewStudent.profileSummary?.academics?.testsTaken || 0} given / {viewStudent.profileSummary?.academics?.testsAssigned || 0} assigned
                </p>
                <p className="text-xs text-amber-600 mt-1">
                  {viewStudent.profileSummary?.academics?.testsAbsent || 0} tests on absent/leave days
                </p>
              </div>
              <div className="rounded-xl border border-rose-100 bg-rose-50 p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-rose-500">Fee Status</p>
                <p className={`text-sm font-bold mt-1 ${getFeeStatusMeta(viewStudent.profileSummary?.fees?.currentMonthStatus).tone}`}>
                  {formatMonthYear(
                    viewStudent.profileSummary?.fees?.currentMonth,
                    viewStudent.profileSummary?.fees?.currentYear
                  )}: {getFeeStatusMeta(viewStudent.profileSummary?.fees?.currentMonthStatus).label}
                </p>
                <p className="text-xs text-rose-600 mt-1">
                  Previous months: {viewStudent.profileSummary?.fees?.allPreviousMonthsClear ? "All clear" : `${viewStudent.profileSummary?.fees?.previousMonthsUnpaid || 0} pending`}
                </p>
              </div>
            </div>

            <div className="px-6 pb-2">
              <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-2">Promotion History</p>
              {viewStudent.promotionHistory?.length ? (
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {viewStudent.promotionHistory.slice().reverse().map((item, index) => (
                    <div key={`${item.promotedAt}-${index}`} className="rounded-lg border border-gray-100 px-3 py-2 text-sm text-gray-700">
                      {item.fromClassName || "Unknown"} to {item.toClassName || "Unknown"} on {item.promotedAt || "—"}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No promotion history yet.</p>
              )}
            </div>

            <div className="px-6 pb-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wide">Promote To</label>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const nextClassId = e.target.value
                    if (nextClassId) handlePromoteStudent(viewStudent._id, nextClassId)
                  }}
                  disabled={!viewStudent.canPromote}
                  className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">Select class</option>
                  {classes
                    .filter(cls => cls._id !== (viewStudent.studentClass?._id || viewStudent.studentClass))
                    .map(cls => (
                      <option key={cls._id} value={cls._id}>{cls.name}</option>
                    ))}
                </select>
                {!viewStudent.canPromote && (
                  <p className="mt-1 text-xs text-red-500">Withdrawn student ko promote nahi kiya ja sakta.</p>
                )}
              </div>
              <div>
                <label className="text-xs text-gray-400 font-semibold uppercase tracking-wide">
                  {viewStudent.status === "withdrawn" ? "Reactivate Student" : "Withdrawal Reason"}
                </label>
                {viewStudent.status === "withdrawn" ? (
                  <Button
                    text="Reactivate"
                    variant="success"
                    size="sm"
                    className="mt-1"
                    onClick={() => handleStatusChange(viewStudent, "active")}
                  />
                ) : (
                  <textarea
                    value={withdrawalReason}
                    onChange={(e) => setWithdrawalReason(e.target.value)}
                    rows={2}
                    className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm resize-none"
                    placeholder="Reason for withdrawal"
                  />
                )}
              </div>
            </div>

            <div className="px-6 pb-2 grid grid-cols-1 xl:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-emerald-800">Fee History</h3>
                  <span className="text-xs text-emerald-600">
                    {viewStudent.feeHistory?.length || 0} months
                  </span>
                </div>

                <div className="mt-3 rounded-xl border border-emerald-100 bg-white p-3 text-xs text-gray-700">
                  <p>
                    Current month:
                    {" "}
                    <span className={`font-semibold ${getFeeStatusMeta(viewStudent.profileSummary?.fees?.currentMonthStatus).tone}`}>
                      {formatMonthYear(
                        viewStudent.profileSummary?.fees?.currentMonth,
                        viewStudent.profileSummary?.fees?.currentYear
                      )} {getFeeStatusMeta(viewStudent.profileSummary?.fees?.currentMonthStatus).label}
                    </span>
                  </p>
                  <p className="mt-1">
                    Previous months:
                    {" "}
                    <span className="font-semibold">
                      {viewStudent.profileSummary?.fees?.allPreviousMonthsClear ? "All clear" : `${viewStudent.profileSummary?.fees?.previousMonthsUnpaid || 0} pending`}
                    </span>
                  </p>
                  <p className="mt-1">
                    Last paid:
                    {" "}
                    <span className="font-semibold">
                      {formatMonthYear(
                        viewStudent.profileSummary?.fees?.lastPaidMonth,
                        viewStudent.profileSummary?.fees?.lastPaidYear
                      )}
                    </span>
                  </p>
                </div>

                {viewStudent.feeHistory?.length ? (
                  <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pr-1">
                    {viewStudent.feeHistory.map((record) => (
                      <div key={record.id} className="rounded-xl border border-emerald-100 bg-white p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{formatMonthYear(record.month, record.year)}</p>
                            <p className="mt-0.5 text-xs text-gray-500">
                              Base {formatCurrency(record.amount)} • Fine {formatCurrency(record.fine)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-xs font-semibold capitalize ${getFeeStatusMeta(record.status).tone}`}>
                              {getFeeStatusMeta(record.status).label}
                            </p>
                            <p className="mt-1 text-sm font-bold text-emerald-700">
                              {formatCurrency(record.totalWithFine)}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 text-xs text-gray-600">
                          <p>Discount: {formatCurrency(record.discount)}</p>
                          <p>Stationery in fee: {formatCurrency(record.stationeryAmount)}</p>
                          <p>Paid date: {record.paidDate ? formatDate(record.paidDate) : "Not paid yet"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-gray-500">No fee history found.</p>
                )}
              </div>

              <div className="rounded-2xl border border-fuchsia-100 bg-fuchsia-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-fuchsia-800">Stationery History</h3>
                  <span className="text-xs text-fuchsia-600">
                    {viewStudent.stationeryHistory?.length || 0} records
                  </span>
                </div>

                {viewStudent.stationeryHistory?.length ? (
                  <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pr-1">
                    {viewStudent.stationeryHistory.map((record) => (
                      <div key={record.id} className="rounded-xl border border-fuchsia-100 bg-white p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{formatDate(record.date)}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {record.items?.map((item) => `${item.itemName} x ${item.qty}`).join(", ") || "-"}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-bold text-fuchsia-700">{formatCurrency(record.totalAmount)}</p>
                            <p className="text-xs font-semibold mt-0.5">
                              {record.paymentStatus}
                            </p>
                          </div>
                        </div>

                        <div className="mt-2 text-xs text-gray-600 space-y-1">
                          {record.paymentStatus === "PAID" && (
                            <p>Payment received on purchase date.</p>
                          )}
                          {record.paymentStatus === "PENDING" && (
                            <p>Payment is still pending.</p>
                          )}
                          {record.paymentStatus === "ADDED TO FEE" && (
                            <>
                              <p>
                                Added to fee: {record.recoveredInFeeMonth && record.recoveredInFeeYear
                                  ? `${record.recoveredInFeeMonth} ${record.recoveredInFeeYear}`
                                  : "Not recovered yet"}
                              </p>
                              <p>
                                Fee payment date: {record.feePaidDate ? formatDate(record.feePaidDate) : "Not paid yet"}
                              </p>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-gray-500">No stationery history found.</p>
                )}
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-amber-800">Academic Report</h3>
                  <span className="text-xs text-amber-600">
                    {viewStudent.academicReport?.length || 0} tests
                  </span>
                </div>

                {viewStudent.academicReport?.length ? (
                  <div className="mt-3 space-y-3 max-h-72 overflow-y-auto pr-1">
                    {viewStudent.academicReport.map((report) => (
                      <div key={report.assessmentId} className="rounded-xl border border-amber-100 bg-white p-3">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{report.subject}</p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {report.type} {report.term ? `| ${report.term}` : ""} {report.month ? `| ${report.month}` : ""}
                            </p>
                          </div>
                          <p className="text-xs text-gray-500">{formatDate(report.date)}</p>
                        </div>

                        <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                          <div className="rounded-lg bg-light px-2 py-2">
                            <p className="text-gray-400">Teacher</p>
                            <p className="mt-1 font-semibold text-gray-700">{report.teacherName}</p>
                          </div>
                          <div className="rounded-lg bg-light px-2 py-2">
                            <p className="text-gray-400">Attendance</p>
                            <p className={`mt-1 font-semibold ${
                              report.studentWasAbsent ? "text-red-600" : "text-gray-700"
                            }`}>
                              {report.attendanceStatus}
                            </p>
                          </div>
                          <div className="rounded-lg bg-light px-2 py-2">
                            <p className="text-gray-400">Marks</p>
                            <p className="mt-1 font-semibold text-gray-700">
                              {report.obtainedMarks != null ? `${report.obtainedMarks} / ${report.totalMarks}` : `Not entered / ${report.totalMarks}`}
                            </p>
                          </div>
                          <div className="rounded-lg bg-light px-2 py-2">
                            <p className="text-gray-400">Status</p>
                            <p className={`mt-1 font-semibold ${
                              report.studentWasAbsent ? "text-red-600" : "text-emerald-700"
                            }`}>
                              {report.studentWasAbsent ? "Student was absent" : "Student was present"}
                            </p>
                          </div>
                        </div>

                        {report.studentWasAbsent && (
                          <p className="mt-2 text-xs text-red-600">{report.absentRemark}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-gray-500">No academic report found.</p>
                )}
              </div>
            </div>

            <div className="px-6 pb-5 flex justify-end gap-2">
              {viewStudent.canWithdraw && (
                <Button
                  text="Withdraw"
                  variant="danger"
                  size="sm"
                  onClick={() => handleStatusChange(viewStudent, "withdrawn")}
                />
              )}
              <Button
                text="Edit Student"
                variant="primary"
                size="sm"
                onClick={() => {
                  dispatch(setEditingStudent(viewStudent))
                  navigate(`${basePath}/addStudent`)
                  setViewStudent(null)
                }}
              />
              <Button
                text="Close"
                variant="secondary"
                size="sm"
                onClick={() => setViewStudent(null)}
              />
            </div>
          </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Student
