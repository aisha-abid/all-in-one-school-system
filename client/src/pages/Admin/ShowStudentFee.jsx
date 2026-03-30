import React, { useEffect, useMemo, useState } from 'react'
import Search from '../../components/Search'
import HeadingNav from '../../components/HeadingNav'
import MonthSelect from '../../components/MonthSelect'
import Button from '../../components/Button'
import Table from '../../components/Table'
import { useParams } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {fetchStudentFees,createStudentFee,updateStudentFee,fetchClassFee,saveClassFee} from '../../features/paymentThunk.js'
import { fetchPurchases } from '../../features/stockThunk.js'

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const getPurchaseMonthName = (dateValue) => {
  if (!dateValue) return ""
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return ""
  return MONTH_NAMES[date.getMonth()]
}

const formatPurchaseDate = (dateValue) => {
  if (!dateValue) return "-"
  const date = new Date(dateValue)
  if (Number.isNaN(date.getTime())) return dateValue
  return date.toLocaleDateString("en-PK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })
}

const ShowStudentFee = () => {
  const dispatch = useDispatch()
  const { classId } = useParams()
  const students = useSelector(state => state.students.list)
  const feeList = useSelector(state => state.studentFee.list)
  const classFee = useSelector(state => state.classFee.current)
  const purchases = useSelector(state => state.stock.purchases || [])
  const [month, setMonth] = useState("January")
  const currentYear = new Date().getFullYear()
  const [year, setYear] = useState(currentYear)

  const [searchTerm, setSearchTerm] = useState("")
  const [showClassFeeModal, setShowClassFeeModal] = useState(false)
  const [showStudentFeeModal, setShowStudentFeeModal] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [amount, setAmount] = useState("")
  const [classFeeAmount, setClassFeeAmount] = useState("")
  const [status, setStatus] = useState("paid")
  const [fine, setFine] = useState(0)
  const [appliedDiscount, setAppliedDiscount] = useState(0)
  const [baseFeeAmount, setBaseFeeAmount] = useState(0)
  const [stationeryFeeAmount, setStationeryFeeAmount] = useState(0)
  const [modalMonth, setModalMonth] = useState("January")
  const [modalYear, setModalYear] = useState(currentYear)
  const isAllMonthsView = !month


  // load class fee
  useEffect(() => {
    dispatch(fetchClassFee(classId))
  }, [dispatch, classId])

  useEffect(() => {
    dispatch(fetchPurchases())
  }, [dispatch])

  // load student payments
  useEffect(() => {
    dispatch(fetchStudentFees({ classId, month, year }))
  }, [dispatch, classId, month, year])

  const getStationeryPurchases = (studentId, feeRecord = null, targetMonth = month, targetYear = year) => {
    const selectedMonthName = targetMonth || month
    const selectedYear = Number(targetYear || year)

    return purchases
      .filter((purchase) => String(purchase.studentId?._id || purchase.studentId) === String(studentId))
      .filter((purchase) => purchase.paymentStatus === "ADDED TO FEE")
      .filter((purchase) => getPurchaseMonthName(purchase.date) === selectedMonthName)
      .filter((purchase) => {
        const purchaseYear = new Date(purchase.date).getFullYear()
        return purchaseYear === selectedYear
      })
      .filter((purchase) => {
        if (!feeRecord) return !purchase.addedToFeeSettled
        return !purchase.addedToFeeSettled || String(purchase.linkedStudentFeeId || "") === String(feeRecord._id)
      })
  }

  const getAddedToFeeAmount = (studentId, feeRecord = null, targetMonth = month, targetYear = year) => {
    return getStationeryPurchases(studentId, feeRecord, targetMonth, targetYear)
      .reduce((sum, purchase) => sum + Number(purchase.totalAmount || 0), 0)
  }

  const getStudentFeeDefaults = (studentRow, targetMonth = month, targetYear = year) => {
    const studentProfile = studentRow?.student?.feeProfile || {}
    const defaultBaseFee = Number(studentProfile.classFee || classFee?.fees?.[targetYear] || 0)
    const defaultDiscount = Number(studentProfile.discount || 0)
    const defaultStationeryAmount = getAddedToFeeAmount(
      studentRow?.studentId || studentRow?.id,
      studentRow?.feeRecord,
      targetMonth,
      targetYear
    )
    const defaultFinalFee = Math.max(
      0,
      Number(studentProfile.finalFee ?? (defaultBaseFee - defaultDiscount))
    )

    return {
      baseFee: defaultBaseFee,
      discount: Number(studentRow?.feeRecord?.discount ?? defaultDiscount),
      stationeryAmount: defaultStationeryAmount,
      payableFee: Number(studentRow?.feeRecord?.amount ?? (defaultFinalFee + defaultStationeryAmount)),
      fine: Number(studentRow?.feeRecord?.fine ?? 0),
      status: studentRow?.feeRecord?.status || "unpaid",
    }
  }

  useEffect(() => {
    if (showStudentFeeModal && selectedStudent) {
      const nextMonth = selectedStudent?.feeRecord?.month || selectedStudent?.month || month
      const nextYear = selectedStudent?.feeRecord?.year || selectedStudent?.year || year
      setModalMonth(nextMonth)
      setModalYear(Number(nextYear))
    }
  }, [showStudentFeeModal, selectedStudent, month, year])

  const selectedStationeryPurchases = useMemo(() => {
    if (!selectedStudent) return []

    return getStationeryPurchases(
      selectedStudent.studentId || selectedStudent.id,
      selectedStudent.feeRecord,
      modalMonth,
      modalYear
    )
  }, [selectedStudent, purchases, modalMonth, modalYear])

  useEffect(() => {
    if (showStudentFeeModal && selectedStudent) {
      const defaults = getStudentFeeDefaults(selectedStudent, modalMonth, modalYear)
      setBaseFeeAmount(defaults.baseFee)
      setAppliedDiscount(defaults.discount)
      setStationeryFeeAmount(defaults.stationeryAmount)
      setAmount(defaults.payableFee)
      setFine(defaults.fine)
      setStatus(defaults.status)
    }
  }, [selectedStudent, classFee, purchases, showStudentFeeModal, modalMonth, modalYear])


  const classStudents = useMemo(() => {
    return students.filter(s => String(s.studentClass?.name) === String(classId))
  }, [students, classId])

  const data = useMemo(() => {
    const rows = isAllMonthsView
      ? classStudents.flatMap(std => {
          const studentFeeRecords = feeList
            .filter(f =>
              f &&
              f.studentId?.toString() === std._id?.toString() &&
              String(f.year) === String(year)
            )
            .sort((a, b) => String(a.month || "").localeCompare(String(b.month || "")))

          return studentFeeRecords.map(feeRecord => ({
            id: `${std._id}-${feeRecord._id}`,
            studentId: std._id,
            rollNo: std.rollNumber || 'N/A',
            name: std.studentName || 'N/A',
            fatherName: std.parentName || 'N/A',
            student: std,
            month: feeRecord.month,
            year: feeRecord.year,
            status: feeRecord.status || "unpaid",
            feeRecord,
          }))
        })
      : classStudents.map(std => {
          const feeRecord = feeList.find(f =>
            f &&
            f.studentId?.toString() === std._id?.toString() &&
            f.month === month &&
            String(f.year) === String(year)
          )

          return {
            id: std._id,
            studentId: std._id,
            rollNo: std.rollNumber || 'N/A',
            name: std.studentName || 'N/A',
            fatherName: std.parentName || 'N/A',
            student: std,
            month: feeRecord ? feeRecord.month : month,
            year: feeRecord ? feeRecord.year : year,
            status: feeRecord ? feeRecord.status : "unpaid",
            feeRecord
          }
        })

    return rows.filter(item=> item.id)
    .filter(item=>
      String(item.name).toLowerCase().includes(searchTerm.toLowerCase()) || 
      String(item.rollNo).toLowerCase().includes(searchTerm.toLowerCase()) || 
      String(item.fatherName).toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [classStudents, feeList, isAllMonthsView, month, year, searchTerm])
  const feeSummary = useMemo(() => {
  let totalCollected = 0
  let pendingAmount = 0
  let paidStudents = 0
  let pendingStudentCount=0
  let totalDiscount=0
  let totalFine=0
  let expectedRevenue=0

  data.forEach(item => {
    const defaults = getStudentFeeDefaults(item)
    const baseFee = Number(defaults.baseFee)
    const discount = Number(item.feeRecord?.discount ?? defaults.discount)
    const stationeryAmount = Number(item.feeRecord?.stationeryAmount ?? defaults.stationeryAmount)
    const fine = Number(item.feeRecord?.fine ?? 0)
    const netAmount = Number(item.feeRecord?.amount ?? defaults.payableFee) + fine
    expectedRevenue +=baseFee

    if (item.status === "paid") {
      totalCollected += netAmount
      totalDiscount += discount
      totalFine += fine
      paidStudents += 1
    } else {
      pendingAmount += Math.max(0, baseFee - discount + stationeryAmount) + fine
      pendingStudentCount += 1
    }
  })
  return {
    totalCollected,
    pendingAmount,
    paidStudents,
    pendingStudents:pendingStudentCount,
    totalStudents: data.length,
    totalDiscount,
    totalFine,
    expectedRevenue
  }
}, [data, classFee, year, purchases])
  const handleSaveClassFee = async () => {
    try{
     await dispatch(saveClassFee({
      classId,
      amount: Number(classFeeAmount),
      year
    })).unwrap()
    setShowClassFeeModal(false)
    }catch(err){
    console.error(err)
    }    
  }

  const handleSavePayment = async () => {
    const recordMonth = modalMonth
    const recordYear = modalYear
    const payload = {
      studentId: selectedStudent.studentId || selectedStudent.id,
      classId,
      month: recordMonth,
      year: recordYear,
      amount: Number(amount),
      discount: Number(appliedDiscount),
      stationeryAmount: Number(stationeryFeeAmount),
      fine: Number(fine), 
      status,
      paidDate: new Date().toISOString().split("T")[0]
    }
    try{
    if (selectedStudent.feeRecord) {
     await dispatch(updateStudentFee({
        id: selectedStudent.feeRecord._id,
        data: payload
      })).unwrap()
    } 
    else {
    await dispatch(createStudentFee(payload)).unwrap()
    }
    //Refresh the fee list after saving
    await dispatch(fetchStudentFees({classId,month,year}))
    setShowStudentFeeModal(false)
    setSelectedStudent(null)
    setAmount("")
  }
  catch(err){
  console.error("Error Saving Fee",err)
}
}

  const columns = [
    { header: "Roll No", accessor: "rollNo" },
    { header: "Name", accessor: "name" },
    { header: "Father Name", accessor: "fatherName" },
    { header: "Month", accessor: "month" },
    { header: "Year", accessor: "year" },
    
    { header: "Status", accessor: "status" },
    {
      header: "Actions",
      accessor: (row) => (
        <Button
          text={row.feeRecord ? "Edit" : "Add"}
          variant="primary"
          disabled={isAllMonthsView && !row.feeRecord}
          onClick={() => {
            setSelectedStudent(row)
            setShowStudentFeeModal(true)
          }}
        />
      )
    }
  ]
  return (
    <div className='flex flex-col gap-2'>
      <HeadingNav text={`${classId}`} />

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Search value={searchTerm} onSearchChange={setSearchTerm}/>
          <MonthSelect month={month} onMonthChange={setMonth} year={year} onYearChange={setYear} useMonthNames />
        </div>

        <Button text="Set Fee" onClick={() => setShowClassFeeModal(true)} />
      </div>



      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-3">

  {/* Total Collected */}
  <div className="bg-white rounded-2xl shadow p-4 border">
    <p className="text-gray-500 text-sm">Total Collected</p>
    <h2 className="text-2xl font-bold text-green-600">
      Rs {feeSummary.totalCollected}
    </h2>
    <p className="text-xs text-gray-400">
      {month} {year}
    </p>
  </div>

  {/* Pending Amount */}
  <div className="bg-white rounded-2xl shadow p-4 border">
    <p className="text-gray-500 text-sm">Pending Amount</p>
    <h2 className="text-2xl font-bold text-red-600">
      Rs {feeSummary.pendingAmount}
    </h2>
    <p className="text-xs text-gray-400">
      Needs collection
    </p>
  </div>

  {/* Paid Students */}
  <div className="bg-white rounded-2xl shadow p-4 border">
    <p className="text-gray-500 text-sm">Paid Students</p>
    <h2 className="text-2xl font-bold text-blue-600">
      {feeSummary.paidStudents} / {feeSummary.totalStudents}
    </h2>
    <p className="text-xs text-gray-400">
      This month
    </p>
  </div>

  {/* Pending Students */}
<div className="bg-white rounded-2xl shadow p-4 border">
  <p className="text-gray-500 text-sm">Pending Students</p>
  <h2 className="text-2xl font-bold text-yellow-600">
    {feeSummary.pendingStudents} / {feeSummary.totalStudents}
  </h2>
  <p className="text-xs text-gray-400">
    Fee not paid yet
  </p>
</div>
</div>
      <Table columns={columns} data={data}/>
              {showClassFeeModal && (
              <div className="fixed inset-0 z-50 bg-black/50 px-3 py-4 sm:px-4 flex items-center justify-center">
                <div className="bg-white p-4 sm:p-5 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
                  <h2 className="text-lg font-bold mb-4">Set Class Fee</h2>
                   <p><b>Class:</b> {classId}</p>
                    <input
        type="number"
        placeholder="Monthly Fee"
        className="border p-2 w-full mt-2"
        value={classFeeAmount}
        onChange={(e)=>setClassFeeAmount(Number(e.target.value))}
      />
      <select
  className="border p-2 w-full mt-2"
  value={year}
  onChange={(e)=>setYear(Number(e.target.value))}
>
  {[currentYear - 1, currentYear, currentYear + 1, currentYear + 2].map(y => (
    <option key={y} value={y}>{y}</option>
  ))}
</select>

            <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4">
        <Button text="Cancel" variant="secondary" onClick={() => setShowClassFeeModal(false)} />
        <Button text="Save Fee" variant="primary" onClick={handleSaveClassFee}/>
      </div>

                  </div>
                </div>
            )}

            {
              showStudentFeeModal && selectedStudent && (
                <div className="fixed inset-0 z-50 bg-black/50 px-3 py-4 sm:px-4 flex items-center justify-center">
    <div className="bg-white p-4 sm:p-5 rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
      <h2 className="text-lg font-bold mb-3">{selectedStudent?.feeRecord? "Edit Fee" :"Add Fee"}</h2>
       <p><b>Student:</b> {selectedStudent.name}</p>

      <label className="block mt-3 text-sm font-medium text-gray-700">Class Fee</label>
       <input
        type="number"
        className="border p-2 w-full mt-1 bg-gray-50"
        value={baseFeeAmount}
        readOnly
      />

      <label className="block mt-3 text-sm font-medium text-gray-700">Discount</label>
       <input
        type="number"
        className="border p-2 w-full mt-1 bg-gray-50"
        value={appliedDiscount}
        readOnly
      />

      <label className="block mt-3 text-sm font-medium text-gray-700">Stationery Added</label>
       <input
        type="number"
        className="border p-2 w-full mt-1 bg-gray-50"
        value={stationeryFeeAmount}
        readOnly
      />

      <label className="block mt-3 text-sm font-medium text-gray-700">Payable Fee</label>
       <input
        type="number"
        placeholder="Enter amount"
        className="border p-2 w-full mt-1 bg-gray-50"
        value={amount}
        readOnly
        onChange={(e) => setAmount(e.target.value)}
      />

<label className="block mt-3 text-sm font-medium text-gray-700">Fine (Rs)</label>
<input
  type="number"
  placeholder="Enter fine"
  className="border p-2 w-full mt-1"
  value={fine}
  onChange={(e) => setFine(e.target.value)}
/>

<label className="block mt-3 text-sm font-medium text-gray-700">Total After Fine</label>
<input
  type="number"
  className="border p-2 w-full mt-1 bg-emerald-50 text-emerald-700"
  value={Number(amount || 0) + Number(fine || 0)}
  readOnly
/>

      <label className="block mt-3 text-sm font-medium text-gray-700">Month and Year</label>
      <MonthSelect
      className="border p-2 w-full mt-1"
       month={modalMonth} year={modalYear} onMonthChange={setModalMonth} onYearChange={setModalYear} useMonthNames />

      <div className="mt-3 rounded-lg border bg-gray-50 p-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-gray-700">Stationery Purchases</p>
          <span className="text-xs text-gray-500">{modalMonth} {modalYear}</span>
        </div>

        {selectedStationeryPurchases.length > 0 ? (
          <div className="mt-3 space-y-2">
            {selectedStationeryPurchases.map((purchase) => (
              <div key={purchase._id} className="rounded-md border bg-white p-2">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium text-gray-700">{formatPurchaseDate(purchase.date)}</span>
                  <span className="text-primary font-semibold">Rs {Number(purchase.totalAmount || 0)}</span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {purchase.items?.map((item) => `${item.itemName} x ${item.qty}`).join(", ") || "No items"}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-sm text-gray-500">No stationery purchase added to fee for this month.</p>
        )}
      </div>

      <label className="block mt-3 text-sm font-medium text-gray-700">Status</label>
      <select
        className="border p-2 w-full mt-1"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        <option value="unpaid">Unpaid</option>
        <option value="paid">Paid</option>
      </select>


      <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 mt-4">
        <Button text="Cancel" variant="secondary"
          onClick={() => setShowStudentFeeModal(false)} />
        <Button text={selectedStudent?.feeRecord?"Update":"Save"}
         variant="primary"
          onClick={handleSavePayment} />
      </div>

      </div>
      </div>
              )
            }

    </div>
  )
}
export default ShowStudentFee
