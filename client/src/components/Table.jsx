import React, { useEffect, useState } from 'react'
import Button from './Button'

const Table = ({
  columns,
  data,
  onEdit,
  onDelete,
  onAddTeacher,
  onMarkAttendance,
  attendanceBeforeLastColumn = false,
}) => {
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 10
  const safeData = data || []
  const totalPages = Math.ceil(safeData.length / rowsPerPage)
  const startIndex = (currentPage - 1) * rowsPerPage
  const endIndex = currentPage * rowsPerPage
  const paginatedData = safeData.slice(startIndex, endIndex)
  const showActionsColumn = Boolean(onEdit || onDelete || onAddTeacher)
  const injectAttendanceBeforeLast = Boolean(onMarkAttendance && attendanceBeforeLastColumn && columns.length > 0)

  const renderAttendanceCell = (row) => (
    <td>
      <div className="flex flex-wrap items-center gap-3">
        {['Present', 'Absent', 'Leave'].map((status) => (
          <label
            key={status}
            className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium transition-all
              ${row.status === status
                ? status === 'Present' ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                : status === 'Absent' ? 'border-highlight/40 bg-highlight/10 text-highlight'
                : 'border-accent/50 bg-accent/15 text-secondary'
                : 'border-primary/10 bg-white text-secondary/60 hover:border-primary/30'
              }`}
          >
            <input
              type="radio"
              name={`attendance-${row._id}`}
              value={status}
              checked={row.status === status}
              onChange={() => onMarkAttendance(row._id, status, row.studentClass?._id)}
              className="hidden"
            />
            {status}
          </label>
        ))}
      </div>
    </td>
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [data])

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages)
    }
  }, [currentPage, totalPages])

  return (
    <div className="w-full space-y-2">
      <div className="app-table-shell">
        <div className="app-table-scroll">
        <table className="app-table">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 text-secondary">
              {columns.map((col, index) => (
                <React.Fragment key={index}>
                  {injectAttendanceBeforeLast && index === columns.length - 1 && (
                    <th>
                      Attendance
                    </th>
                  )}
                  <th>
                    {col.header}
                  </th>
                </React.Fragment>
              ))}

              {onMarkAttendance && !injectAttendanceBeforeLast && (
                <th>
                  Attendance
                </th>
              )}

              {showActionsColumn && (
                <th>
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, i) => (
                <tr key={i}>
                  {columns.map((col, index) => (
                    <React.Fragment key={index}>
                      {injectAttendanceBeforeLast && index === columns.length - 1 && renderAttendanceCell(row)}
                      <td>
                        {col.cell
                          ? col.cell(row)
                          : typeof col.accessor === 'function'
                          ? col.accessor(row)
                          : row[col.accessor] ?? <span className="text-gray-300">-</span>}
                      </td>
                    </React.Fragment>
                  ))}

                  {onMarkAttendance && !injectAttendanceBeforeLast && renderAttendanceCell(row)}

                  {showActionsColumn && (
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        {onEdit && (
                          <Button
                            text="Edit"
                            size="sm"
                            variant="primary"
                            onClick={() => onEdit(row)}
                          />
                        )}
                        {onDelete && (
                          <Button
                            text="Delete"
                            size="sm"
                            variant="danger"
                            onClick={() => onDelete(row)}
                          />
                        )}
                        {onAddTeacher && (
                          <Button
                            text={row.teacherAssigned ? 'Edit Teacher' : 'Add Teacher'}
                            size="sm"
                            variant="accent"
                            onClick={() => onAddTeacher(row)}
                          />
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={columns.length + (onMarkAttendance ? 1 : 0) + (onEdit || onDelete || onAddTeacher ? 1 : 0)}
                  className="text-center py-12"
                >
                  <div className="flex flex-col items-center gap-2 text-secondary/45">
                    <p className="text-sm font-medium">No data available</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col gap-3 px-1 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-secondary/55">
            Showing {startIndex + 1}-{Math.min(endIndex, safeData.length)} of {safeData.length}
          </p>
          <div className="flex flex-wrap items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-full border border-primary/15 px-3 py-1 text-xs text-secondary hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {'< Prev'}
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
              .reduce((acc, p, idx, arr) => {
                if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...')
                acc.push(p)
                return acc
              }, [])
              .map((item, idx) =>
                item === '...' ? (
                  <span key={idx} className="px-2 text-xs text-secondary/45">...</span>
                ) : (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(item)}
                    className={`h-8 w-8 rounded-full border text-xs font-medium transition
                      ${currentPage === item
                        ? 'border-primary bg-primary text-white'
                        : 'border-primary/15 text-secondary hover:bg-white'
                      }`}
                  >
                    {item}
                  </button>
                )
              )}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-full border border-primary/15 px-3 py-1 text-xs text-secondary hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {'Next >'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Table
