import React, { useEffect, useMemo, useState } from 'react'
import HeadingNav from '../../components/HeadingNav'
import MonthSelect from '../../components/MonthSelect'
import Table from '../../components/Table'
import Button from '../../components/Button'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchStudentFees } from '../../features/paymentThunk'

const StudentFee = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [month, setMonth] = useState("January")
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)


  const classes = useSelector(state => state.classes.classes)
  const feeList = useSelector(state => state.studentFee.list || [])

  // Fetch all fees whenever month/year change
  useEffect(() => {
    dispatch(fetchStudentFees({ month, year }))
  }, [dispatch, month, year])

  // Unique classes array
  const classesRecord = useMemo(() => {
    return [...new Set(classes.map(c => c?.classes?.name || c?.name))]
  }, [classes])

  // Filtered & summarized data for table
  const classSummary = useMemo(() => {
    return classesRecord
      .map(cls => {
        const classData = classes.find(c => c.name === cls || c.classes?.name === cls)
        const total = classData?.totalStudents || 0

        // Filter feeList for this class + selected month/year
        const classFees = feeList.filter(fee =>
          (fee?.className === cls || fee?.classId === cls) &&
          fee.month === month &&
          Number(fee.year) === Number(year)
        )

        const paid = classFees?.filter(fee => fee.status === "paid")?.length || 0
        const unpaid = Math.max(total - paid,0)

        return {
          classId: cls,
          className: cls,
          students: total,
          paid,
          unpaid
        }
      })
  }, [classes, classesRecord, feeList, month, year])

  const handleViewClass = (classId) => {
    navigate(`/admin/student-fee/${classId}`)
  }

  const columns = [
    { header: "Class", accessor: "className" },
    { header: "Students", accessor: "students" },
    { header: "Paid", accessor: "paid" },
    { header: "Unpaid", accessor: "unpaid" },
    {
      header: "Actions",
      accessor: (row) => (
        <Button
          text="View"
          variant="primary"
          onClick={() => handleViewClass(row.classId)}
        />
      )
    }
  ]

  return (
    <div className='flex flex-col gap-2'>
      <HeadingNav text="Student Fee" />

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
         
       
          <MonthSelect month={month} onMonthChange={setMonth} year={year} onYearChange={setYear} />
        </div>
      </div>

      <Table columns={columns} data={classSummary} />
    </div>
  )
}

export default StudentFee
