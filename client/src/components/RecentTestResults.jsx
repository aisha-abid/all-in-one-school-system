import React, { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchAllAssessments } from '../features/assessmentThunk'
import { fetchStudents } from '../features/studentThunk'
import Button from './Button'

const RecentTestResults = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  
  const assessments = useSelector(state => state.assessments.list)
  const students = useSelector(state => state.students.list)
  const classes = useSelector(state => state.classes.classes)

  useEffect(() => {
    dispatch(fetchAllAssessments())
    dispatch(fetchStudents())
  }, [dispatch])

  // Get most recent completed assessment
  const recentTest = useMemo(() => {
    const completedTests = assessments.filter(a => a.status === "completed")
    if (completedTests.length === 0) return null

    // Sort by date descending
    const sorted = [...completedTests].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    )

    const test = sorted[0]
    const classId = String(test.classId)

    // Get class info
    const cls = classes.find(c => String(c._id) === classId)

    // Get students for this class
    const classStudents = students.filter(
      s => String(s.studentClass?._id || s.studentClass) === classId
    )

    // Calculate results
    const studentResults = classStudents.map(st => {
      const obtained = st.marks?.[test._id]
      const percentage = obtained !== undefined && obtained !== null
        ? ((Number(obtained) / Number(test.marks)) * 100)
        : 0

      return {
        studentId: st._id,
        studentName: st.studentName,
        obtained: obtained ?? 0,
        percentage,
        status: percentage >= 50 ? "Pass" : "Fail"
      }
    }).filter(s => s.obtained > 0) // Only students who gave the test

    // Sort by percentage
    studentResults.sort((a, b) => b.percentage - a.percentage)

    const totalStudents = studentResults.length
    const passedStudents = studentResults.filter(s => s.status === "Pass").length
    const passPercentage = totalStudents > 0
      ? ((passedStudents / totalStudents) * 100).toFixed(1)
      : 0

    const averagePercentage = totalStudents > 0
      ? (studentResults.reduce((sum, s) => sum + s.percentage, 0) / totalStudents).toFixed(1)
      : 0

    const topper = studentResults[0] || null
    const topThree = studentResults.slice(0, 3)

    const strongStudents = studentResults.filter(s => s.percentage >= 75).length
    const weakStudents = studentResults.filter(s => s.percentage < 50).length

    return {
      ...test,
      className: cls?.name || "Unknown Class",
      classId,
      totalStudents,
      passedStudents,
      passPercentage: Number(passPercentage),
      averagePercentage: Number(averagePercentage),
      topper,
      topThree,
      strongStudents,
      weakStudents
    }
  }, [assessments, students, classes])

  if (!recentTest) {
    return (
      <div className="bg-white p-6 rounded-lg border shadow-sm">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">📊 Recent Test Results</h3>
        <p className="text-gray-500 text-center py-8">No recent test results available</p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-xl border-2 border-blue-200 shadow-lg">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">📊 Latest Test Results</h3>
          <p className="text-sm text-gray-600">
            {recentTest.className} - {recentTest.subject} ({recentTest.type})
          </p>
          <p className="text-xs text-gray-500">{recentTest.date}</p>
        </div>
        <Button
          text="View Full Report"
          variant="primary"
          onClick={() => navigate(`/admin/result/${recentTest.classId}`)}
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-white p-3 rounded-lg shadow-sm">
          <p className="text-xs text-gray-600">Students</p>
          <p className="text-2xl font-bold text-gray-900">{recentTest.totalStudents}</p>
        </div>
        <div className="bg-green-100 p-3 rounded-lg">
          <p className="text-xs text-green-700">Pass Rate</p>
          <p className="text-2xl font-bold text-green-900">{recentTest.passPercentage}%</p>
        </div>
        <div className="bg-blue-100 p-3 rounded-lg">
          <p className="text-xs text-blue-700">Average</p>
          <p className="text-2xl font-bold text-blue-900">{recentTest.averagePercentage}%</p>
        </div>
        <div className="bg-purple-100 p-3 rounded-lg">
          <p className="text-xs text-purple-700">Strong</p>
          <p className="text-2xl font-bold text-purple-900">{recentTest.strongStudents}</p>
        </div>
      </div>

      {/* Topper */}
      {recentTest.topper && (
        <div className="bg-gradient-to-r from-yellow-100 to-yellow-200 p-4 rounded-lg border-2 border-yellow-300 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-4xl">🏆</div>
              <div>
                <p className="text-xs text-yellow-800 font-medium">Top Scorer</p>
                <p className="text-lg font-bold text-yellow-900">{recentTest.topper.studentName}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-yellow-900">{recentTest.topper.percentage.toFixed(1)}%</p>
              <p className="text-xs text-yellow-800">{recentTest.topper.obtained}/{recentTest.marks}</p>
            </div>
          </div>
        </div>
      )}

      {/* Performance Breakdown */}
      <div className="bg-white p-4 rounded-lg">
        <h4 className="text-sm font-semibold text-gray-800 mb-3">Performance Breakdown</h4>
        <div className="flex gap-2 h-8">
          <div 
            className="bg-green-500 rounded flex items-center justify-center text-white text-xs font-medium"
            style={{width: `${(recentTest.strongStudents / recentTest.totalStudents * 100) || 0}%`}}
            title={`${recentTest.strongStudents} Strong (75%+)`}
          >
            {recentTest.strongStudents > 0 && recentTest.strongStudents}
          </div>
          <div 
            className="bg-yellow-500 rounded flex items-center justify-center text-white text-xs font-medium"
            style={{width: `${((recentTest.totalStudents - recentTest.strongStudents - recentTest.weakStudents) / recentTest.totalStudents * 100) || 0}%`}}
            title="Average (50-74%)"
          >
            {(recentTest.totalStudents - recentTest.strongStudents - recentTest.weakStudents) > 0 && 
              (recentTest.totalStudents - recentTest.strongStudents - recentTest.weakStudents)}
          </div>
          <div 
            className="bg-red-500 rounded flex items-center justify-center text-white text-xs font-medium"
            style={{width: `${(recentTest.weakStudents / recentTest.totalStudents * 100) || 0}%`}}
            title={`${recentTest.weakStudents} Weak (<50%)`}
          >
            {recentTest.weakStudents > 0 && recentTest.weakStudents}
          </div>
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-600">
          <span>💪 Strong: {recentTest.strongStudents}</span>
          <span>👍 Average: {recentTest.totalStudents - recentTest.strongStudents - recentTest.weakStudents}</span>
          <span>📚 Weak: {recentTest.weakStudents}</span>
        </div>
      </div>
    </div>
  )
}

export default RecentTestResults