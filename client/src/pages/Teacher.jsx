import React, { useEffect, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Search from '../components/Search'
import Button from '../components/Button'
import Table from '../components/Table'
import DeleteModal from '../components/DeleteModal'
import { FaEdit, FaEye, FaTrash } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { clearEditingTeacher, setEditingTeacher } from '../features/teachers/TeacherSlice'
import { deleteTeacher, fetchTeachers } from '../features/teacherThunk'
import useDeleteModal from '../hooks/useDeleteModal'

const Teacher = () => {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const teachers  = useSelector(state => state.teachers.list)
  const loading   = useSelector(state => state.teachers.loading)
  const user      = useSelector(state => state.auth.user)
  const basePath = user?.role === "principal" ? "/admin" : "/assistant"

  const [searchTerm, setSearchTerm] = useState("")

  const { openDeleteModal, handleDeleteClick, confirmDelete, closeDeleteModal } =
    useDeleteModal((id) => dispatch(deleteTeacher(id)))

  useEffect(() => {
    dispatch(fetchTeachers())
  }, [dispatch])

  const filteredTeachers = teachers.filter(t =>
    t.teacherName?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const columns = [
    {
      header: "Teacher",
      accessor: row => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
            {row.teacherName?.charAt(0)?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-gray-800 truncate">{row.teacherName}</p>
            <p className="text-xs text-gray-400 truncate">{row.email || "—"}</p>
          </div>
        </div>
      )
    },
    {
      header: "Mobile",
      accessor: row => (
        <span className="text-gray-600">{row.mobileNumber || "—"}</span>
      )
    },
    {
      header: "Department",
      accessor: row => row.department
        ? <span className="px-2 py-1 bg-purple-50 text-purple-700 text-xs font-semibold rounded-full">{row.department}</span>
        : <span className="text-gray-300">—</span>
    },
    {
      header: "Designation",
      accessor: row => row.designation
        ? <span className="text-sm text-gray-600">{row.designation}</span>
        : <span className="text-gray-300">—</span>
    },
    {
      header: "Type",
      accessor: row => {
        const colors = {
          "Full-time": "bg-green-50 text-green-700",
          "Part-time":  "bg-yellow-50 text-yellow-700",
          "Contract":   "bg-orange-50 text-orange-700",
        }
        return row.employmentType
          ? <span className={`px-2 py-1 text-xs font-semibold rounded-full ${colors[row.employmentType] || "bg-gray-100 text-gray-600"}`}>
              {row.employmentType}
            </span>
          : <span className="text-gray-300">—</span>
      }
    },
    {
      header: "Actions",
      accessor: row => (
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => navigate(`${basePath}/teacher/${row._id}/profile`)}
            title="View Profile"
            className="w-8 h-8 flex items-center justify-center rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-600 transition"
          >
            <FaEye size={13} />
          </button>
          <button
            onClick={() => {
              dispatch(setEditingTeacher(row))
              navigate(`${basePath}/addTeacher`)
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
      <HeadingNav text="Teacher Management" />

      {/* Top bar */}
      <div className="flex flex-col sm:flex-row gap-2 px-1">
        <Search
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          placeholder="Search teacher by name..."
        />
        <Button
          text="+ Add Teacher"
          onClick={() => {
            dispatch(clearEditingTeacher())
            navigate(`${basePath}/addTeacher`)
          }}
        />
      </div>

      {/* Stats */}
      <div className="flex gap-3 px-1 flex-wrap">
        <div className="bg-blue-50 border border-blue-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-blue-400 font-medium">Total Teachers</span>
          <p className="text-xl font-bold text-blue-700">{teachers.length}</p>
        </div>
        <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-green-400 font-medium">Full-time</span>
          <p className="text-xl font-bold text-green-700">
            {teachers.filter(t => t.employmentType === "Full-time").length}
          </p>
        </div>
        <div className="bg-yellow-50 border border-yellow-100 rounded-xl px-4 py-2 text-sm">
          <span className="text-yellow-500 font-medium">Part-time</span>
          <p className="text-xl font-bold text-yellow-700">
            {teachers.filter(t => t.employmentType === "Part-time").length}
          </p>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center py-16 text-gray-400">
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-sm">Loading teachers...</p>
          </div>
        </div>
      ) : (
        <div className="px-1">
          <Table columns={columns} data={filteredTeachers} />
        </div>
      )}

      <DeleteModal
        isOpen={openDeleteModal}
        onClose={closeDeleteModal}
        onConfirm={confirmDelete}
        message="Are you sure you want to delete this teacher? This action cannot be undone."
      />
    </div>
  )
}

export default Teacher
