import React, { useEffect, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Button from '../components/Button'
import Search from '../components/Search'
import Table from '../components/Table'
import DeleteModal from '../components/DeleteModal'
import AddClassModal from '../components/AddClassModal'
import AddTeacherModal from '../components/AddTeacherModal'
import SubjectModal from '../components/SubjectModal'
import useDeleteModal from '../hooks/useDeleteModal'
import { useSelector, useDispatch } from 'react-redux'
import { fetchClasses, createClass, updateClass, deleteClass, assignClassIncharge } from '../features/classThunks'
import { addSubject, deleteSubject, fetchSubjects,updateSubject } from '../features/subjectThunk'
import { fetchTeachers } from '../features/teacherThunk'
import { setEditingClass } from '../features/academics/Class'
import { FaEdit, FaTrash, FaEye } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

// ── Tab button ─────────────────────────────────────────────────────────────
const Tab = ({ label, active, onClick, count }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all
      ${active
        ? "bg-primary text-white shadow-sm"
        : "bg-white text-gray-500 border border-gray-200 hover:border-primary/40 hover:text-primary"
      }`}
  >
    {label}
    {count !== undefined && (
      <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold
        ${active ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
        {count}
      </span>
    )}
  </button>
)

const Classes = () => {
  const dispatch = useDispatch()
  const navigate=useNavigate()
  const user = useSelector(state => state.auth.user)
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin"

  const classList      = useSelector(state => state.classes.classes)
  const editingClass   = useSelector(state => state.classes.editingClass)
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass)
  const teacherList    = useSelector(state => state.teachers.list)

  const [activeTab,       setActiveTab]       = useState("classes")
  const [searchTerm,      setSearchTerm]      = useState("")
  const [openModal,       setOpenModal]       = useState(false)
  const [openIncharge,    setOpenIncharge]    = useState(false)
  const [openSubject,     setOpenSubject]     = useState(false)
  const [selectedClassId, setSelectedClassId] = useState(null)

  // Subject delete — useDeleteModal object support nahi karta isliye manual state
  const [subjectDeleteOpen,    setSubjectDeleteOpen]    = useState(false)
  const [subjectDeleteTarget,  setSubjectDeleteTarget]  = useState(null) // { subjectId, classId }
  const [editingSubject, setEditingSubject] = useState(null);

  const handleSubjectDeleteClick = (subjectId, classId) => {
    setSubjectDeleteTarget({ subjectId, classId })
    setSubjectDeleteOpen(true)
  }
  const confirmSubjectDelete = async () => {
    if (subjectDeleteTarget) {
      try {
        await dispatch(deleteSubject(subjectDeleteTarget)).unwrap()
        await dispatch(fetchSubjects()).unwrap()
        toast.success("Subject deleted successfully")
      } catch (error) {
        toast.error(error?.message || error || "Failed to delete subject")
        return
      }
    }
    setSubjectDeleteOpen(false)
    setSubjectDeleteTarget(null)
  }
  const closeSubjectDelete = () => {
    setSubjectDeleteOpen(false)
    setSubjectDeleteTarget(null)
  }

  // Class delete modal
  const {
    openDeleteModal: openClassDelete,
    handleDeleteClick: handleClassDeleteClick,
    confirmDelete: confirmClassDelete,
    closeDeleteModal: closeClassDelete,
  } = useDeleteModal(async (id) => {
    await dispatch(deleteClass(id))
    toast.success("Class deleted successfully")
  })

  useEffect(() => {
    dispatch(fetchClasses())
    dispatch(fetchSubjects())
    dispatch(fetchTeachers())
  }, [dispatch])

  const handleClassSave = async (data) => {
    if (data._id) {
      await dispatch(updateClass(data))
      toast.success("Class updated successfully")
      return
    }

    await dispatch(createClass(data))
    toast.success("Class created successfully")
  }

  const handleAssignIncharge = async ({ teacherId, classId }) => {
    const result = await dispatch(assignClassIncharge({ teacherId, classId }))
    if (assignClassIncharge.fulfilled.match(result)) {
      toast.success("Class incharge assigned successfully")
      return
    }

    throw new Error(result.payload || "Failed to assign class incharge")
  }

  const handleAddSubject = async (data) => {
    await dispatch(addSubject(data)).unwrap()
    await dispatch(fetchSubjects()).unwrap()
    toast.success("Subject added successfully")
  }

  const handleUpdateSubject = async (data) => {
    await dispatch(updateSubject(data)).unwrap()
    await dispatch(fetchSubjects()).unwrap()
    toast.success("Subject updated successfully")
  }

  // ── Filtered ──────────────────────────────────────────────────────────
  const filteredClasses = classList.filter(cls =>
    cls.name?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const filteredSubjects = subjectsByClass.filter(cls =>
    cls.className?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cls.subjects?.some(s => s.name?.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  // ── Class table columns ───────────────────────────────────────────────
  const classColumns = [
    {
      header: "Class",
      accessor: row => (
        <span className="font-semibold text-gray-800">{row.name}</span>
      )
    },
    {
      header: "Students",
      accessor: row => (
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-primary">{row.totalStudents ?? 0}</span>
          <span className="text-xs text-gray-400">enrolled</span>
        </div>
      )
    },
    {
      header: "Subjects",
      accessor: row => (
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-purple-600">{row.totalSubjects ?? 0}</span>
          <span className="text-xs text-gray-400">subjects</span>
        </div>
      )
    },
    {
      header: "Incharge",
      accessor: row => {
        const teacher = teacherList.find(t => t._id === row.incharge)
        return teacher ? (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
              {teacher.teacherName?.charAt(0)}
            </div>
            <span className="text-sm text-gray-700">{teacher.teacherName}</span>
          </div>
        ) : (
          <span className="text-xs text-gray-400 italic">Not assigned</span>
        )
      }
    },
    {
      header: "Actions",
      accessor: row => (
        <div className="flex items-center gap-1.5">
          <button
            title="Edit Class"
            onClick={() => {
              dispatch(setEditingClass(row))
              setOpenModal(true)
            }}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-600 transition"
          >
            <FaEdit size={12} />
          </button>
          <button
            title="Delete Class"
            onClick={() => handleClassDeleteClick(row._id)}
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition"
          >
            <FaTrash size={12} />
          </button>
        </div>
      )
    }
  ]

  // ── Subject table columns ─────────────────────────────────────────────
  const subjectColumns = [
    {
      header: "Subject Name",
      accessor: row => (
        <span className="font-medium text-gray-800">{row.name}</span>
      )
    },
    {
      header: "Code",
      accessor: row => (
        <span className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs font-mono rounded">
          {row.code || "—"}
        </span>
      )
    },
    {
      header: "Teacher",
      accessor: row => row.teacher?.teacherName
        ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
              {row.teacher.teacherName.charAt(0)}
            </div>
            <span className="text-sm text-gray-700">{row.teacher.teacherName}</span>
          </div>
        )
        : <span className="text-xs text-gray-400 italic">Not assigned</span>
    },
    {
      header: "Actions",
      accessor: row => (
        <div className='flex gap-2'>
<button
          onClick={() => {setSelectedClassId(row.classId)
                         setEditingSubject(row)
                         setOpenSubject(true)
          }
          }
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-yellow-50 hover:bg-yellow-100 text-red-500 transition"
          title="Edit Subject"
        >
          <FaEdit size={12} />
        </button>
        <button
          onClick={() => handleSubjectDeleteClick(row._id, row.classId)}
          className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition"
          title="Delete Subject"
        >
          <FaTrash size={12} />
        </button>
        </div>
        
      )
    }
  ]

  return (
    <div className="flex flex-col gap-4 min-h-screen bg-gray-50">
      <HeadingNav text="Classes & Subjects" />

      {/* ── Tabs ── */}
      <div className="flex items-center gap-2 px-4 flex-wrap">
        <Tab label="Classes"  active={activeTab === "classes"}  onClick={() => setActiveTab("classes")}  count={classList.length} />
        <Tab label="Subjects" active={activeTab === "subjects"} onClick={() => setActiveTab("subjects")} count={subjectsByClass.reduce((s, c) => s + c.subjects.length, 0)} />
        <Tab label="Teachers" active={activeTab === "teachers"} onClick={() => setActiveTab("teachers")} count={teacherList.length} />
      </div>

      {/* ══════════════════════════════════════
          TAB: CLASSES
      ══════════════════════════════════════ */}
      {activeTab === "classes" && (
        <div className="px-4 flex flex-col gap-4">

          {/* Top bar */}
          <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
            <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} placeholder="Search class..." />
            <div className="flex gap-2">
              <Button
                text="+ Add Class"
                variant="primary"
                size="sm"
                onClick={() => {
                  dispatch(setEditingClass(null))
                  setOpenModal(true)
                }}
              />
              <Button
                text="Assign Incharge"
                variant="secondary"
                size="sm"
                onClick={() => setOpenIncharge(true)}
              />
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Total Classes",   value: classList.length,                                              color: "bg-blue-50 border-blue-100 text-blue-700" },
              { label: "Total Students",  value: classList.reduce((s, c) => s + (c.totalStudents || 0), 0),    color: "bg-green-50 border-green-100 text-green-700" },
              { label: "Total Subjects",  value: classList.reduce((s, c) => s + (c.totalSubjects || 0), 0),    color: "bg-purple-50 border-purple-100 text-purple-700" },
              { label: "With Incharge",   value: classList.filter(c => c.incharge).length,                     color: "bg-amber-50 border-amber-100 text-amber-700" },
            ].map(({ label, value, color }) => (
              <div key={label} className={`rounded-xl border px-4 py-3 ${color}`}>
                <p className="text-xs font-semibold opacity-60 uppercase tracking-wide">{label}</p>
                <p className="text-2xl font-bold mt-0.5">{value}</p>
              </div>
            ))}
          </div>
          

          {filteredClasses.length === 0 ? (
            <div className="bg-white border border-dashed border-gray-200 rounded-2xl py-12 px-6 text-center text-gray-500">
              <p className="text-sm font-semibold">No classes found</p>
              <p className="text-xs mt-1">Create your first class to start assigning students and subjects.</p>
            </div>
          ) : (
            <Table columns={classColumns} data={filteredClasses} />
          )}
        </div>
      )}

      {/* ══════════════════════════════════════
          TAB: SUBJECTS
      ══════════════════════════════════════ */}
      {activeTab === "subjects" && (
        <div className="px-4 flex flex-col gap-4">
          <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} placeholder="Search class or subject..." />

          {filteredSubjects.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-gray-400 gap-2">
              <span className="text-4xl">📚</span>
              <p className="text-sm font-medium">No subjects found</p>
            </div>
          ) : (
            filteredSubjects.map(cls => (
              <div key={cls.classId} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                {/* Class header */}
                <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-bold rounded-full">
                      {cls.className}
                    </span>
                    <span className="text-xs text-gray-400">
                      {cls.subjects.length} subject{cls.subjects.length !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <Button
                    text="+ Add Subject"
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setSelectedClassId(cls.classId)
                      setEditingSubject(null)
                      setOpenSubject(true)
                    }}
                  />
                </div>
                <div className="p-4">
                  {cls.subjects.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center">
                      <p className="text-sm text-gray-500 font-medium">No subjects added yet</p>
                      <p className="text-xs text-gray-400 mt-1">Add the first subject for {cls.className}.</p>
                    </div>
                  ) : (
                    <Table columns={subjectColumns} data={cls.subjects} />
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ══════════════════════════════════════
          TAB: TEACHERS (overview cards)
      ══════════════════════════════════════ */}
      {activeTab === "teachers" && (
        <div className="px-4 flex flex-col gap-4">
          <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} placeholder="Search teacher..." />

          {teacherList.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-gray-400 gap-2">
              <span className="text-4xl">👩‍🏫</span>
              <p className="text-sm font-medium">No teachers found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teacherList
                .filter(t => t.teacherName?.toLowerCase().includes(searchTerm.toLowerCase()))
                .map(t => {
                  const inchargeOf = classList.filter(c => c.incharge === t._id)
                  const subjects   = subjectsByClass
                    .flatMap(c => c.subjects.map(s => ({ ...s, className: c.className })))
                    .filter(s => s.teacher?._id === t._id)

                  return (
                    <div key={t._id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3 hover:shadow-md transition">
                      {/* Header */}
                      <div className="flex items-center gap-3">
                        {t.image ? (
                          <img src={t.image} alt={t.teacherName}
                            className="w-11 h-11 rounded-full object-cover border-2 border-gray-100" />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {t.teacherName?.charAt(0)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-800 truncate">{t.teacherName}</p>
                          <p className="text-xs text-gray-400">{t.designation || t.department || "Teacher"}</p>
                        </div>
                        {t.employmentType && (
                          <span className={`ml-auto text-xs font-semibold px-2 py-0.5 rounded-full flex-shrink-0
                            ${t.employmentType === "Full-time" ? "bg-green-100 text-green-700"
                            : t.employmentType === "Part-time"  ? "bg-yellow-100 text-yellow-700"
                            : "bg-orange-100 text-orange-700"}`}>
                            {t.employmentType}
                          </span>
                        )}
                      </div>

                      {/* Stats row */}
                      <div className="flex gap-2">
                        <div className="flex-1 bg-blue-50 rounded-lg px-3 py-2 text-center">
                          <p className="text-lg font-bold text-blue-700">{inchargeOf.length}</p>
                          <p className="text-xs text-blue-400 font-medium">Incharge</p>
                        </div>
                        <div className="flex-1 bg-purple-50 rounded-lg px-3 py-2 text-center">
                          <p className="text-lg font-bold text-purple-700">{subjects.length}</p>
                          <p className="text-xs text-purple-400 font-medium">Subjects</p>
                        </div>
                      </div>
                      <button
  onClick={() => navigate(`${basePath}/teacher/${t._id}/profile`)}
  className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-primary/5 hover:bg-primary/10 text-primary text-xs font-semibold transition border border-primary/10 mt-1"
>
  <FaEye size={12} /> View Profile
</button>
                    </div>
                  )
                })}
            </div>
          )}
        </div>
      )}

      {/* ── Modals ── */}
      <AddClassModal
        onClose={() => { dispatch(setEditingClass(null)); setOpenModal(false) }}
        onAdd={handleClassSave}
        onUpdate={handleClassSave}
        editingClass={editingClass}
        isOpen={openModal}
      />

      <AddTeacherModal
        isOpen={openIncharge}
        onClose={() => setOpenIncharge(false)}
        onAssign={handleAssignIncharge}
      />

      <SubjectModal
        isOpen={openSubject}
        onClose={() => {
          setOpenSubject(false)
          setEditingSubject(null)
        }}
        onAdd={handleAddSubject}
        onUpdate={handleUpdateSubject}
        classId={selectedClassId}
        teachers={teacherList}
        editingSubject={editingSubject}
/>
      

      <DeleteModal
        isOpen={openClassDelete}
        onClose={closeClassDelete}
        onConfirm={confirmClassDelete}
        message="Delete this class? All its subjects will also be deleted."
      />

      <DeleteModal
        isOpen={subjectDeleteOpen}
        onClose={closeSubjectDelete}
        onConfirm={confirmSubjectDelete}
        message="Are you sure you want to delete this subject?"
      />
    </div>
  )
}

export default Classes
