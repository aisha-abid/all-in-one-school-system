import React, { useEffect, useMemo, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import ClassSelect from '../components/ClassSelect'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Button from '../components/Button'
import Table from '../components/Table'
import { fetchAllAssessments } from '../features/assessmentThunk'
import { fetchClasses } from '../features/classThunks'
import { fetchStudents } from '../features/studentThunk'

const getStudentMark = (studentMarks, assessmentId) => {
  if (!studentMarks) return undefined

  if (studentMarks instanceof Map) {
    return studentMarks.get(String(assessmentId))
  }

  if (Array.isArray(studentMarks)) {
    const match = studentMarks.find(
      entry => String(entry.assessmentId) === String(assessmentId)
    )
    return match?.marks
  }

  return studentMarks[String(assessmentId)]
}

const isMissingMark = (value) => value === undefined || value === null || value === ""

const ExamResult = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [selectedClass, setSelectedClass] = useState("");
  const [activeTab, setActiveTab] = useState("overview"); // overview, comparison

  const user = useSelector(state => state.auth.user);
  const classes = useSelector(state => state.classes.classes || []);
  const assessments = useSelector(state => state.assessments.list || []);
  const students = useSelector(state => state.students.list || []);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";

  useEffect(() => {
    dispatch(fetchAllAssessments());
    dispatch(fetchClasses());
    dispatch(fetchStudents());
  }, [dispatch]);

  // ========== CALCULATE CLASS-WISE PERFORMANCE ==========
  const classPerformance = useMemo(() => {
    return classes.map(cls => {
      const classId = String(cls._id);

      const classAssessments = assessments.filter(
        a => String(a.classId) === classId
      );

      const classStudents = students.filter(
        s => String(s.studentClass?._id || s.studentClass) === classId
      );

      const studentResults = classStudents.map(st => {
        let totalObtained = 0;
        let totalPossible = 0;
        let completedCount = 0;
        let absentCount = 0;

        classAssessments.forEach(a => {
          if (a.status === "completed") {
            completedCount += 1;
            totalPossible += Number(a.marks);

            const obtained = getStudentMark(st.marks, a._id);
            if (isMissingMark(obtained)) {
              absentCount += 1;
            } else {
              totalObtained += Number(obtained);
            }
          }
        });

        const isEvaluated = completedCount > 0;
        const percentage = isEvaluated ? (totalObtained / totalPossible) * 100 : 0;

        let status = "Pending";
        if (isEvaluated) {
          if (absentCount === completedCount) {
            status = "Absent";
          } else if (percentage >= 50) {
            status = "Pass";
          } else {
            status = "Fail";
          }
        }

        return {
          studentId: st._id,
          studentName: st.studentName,
          totalObtained,
          totalPossible,
          percentage,
          isEvaluated,
          status,
        };
      });

      // Only evaluated students affect class performance stats
      const evaluatedResults = studentResults.filter(s => s.isEvaluated);
      evaluatedResults.sort((a, b) => b.percentage - a.percentage);

      const totalStudents = studentResults.length;
      const evaluatedStudents = evaluatedResults.length;
      const pendingStudents = totalStudents - evaluatedStudents;

      const passedStudents = evaluatedResults.filter(s => s.status === "Pass").length;
      const failedStudents = evaluatedStudents - passedStudents;

      const passPercentage = evaluatedStudents > 0
        ? ((passedStudents / evaluatedStudents) * 100).toFixed(1)
        : 0;

      const averagePercentage = evaluatedStudents > 0
        ? (evaluatedResults.reduce((sum, s) => sum + s.percentage, 0) / evaluatedStudents).toFixed(1)
        : 0;

      const topper = evaluatedResults[0] || null;
      const topThree = evaluatedResults.slice(0, 3);

      const strongStudents = evaluatedResults.filter(s => s.percentage >= 75).length;
      const weakStudents = evaluatedResults.filter(s => s.percentage < 50).length;

      let resultStatus = "No Exams";
      if (classAssessments.length > 0) {
        resultStatus = classAssessments.some(a => a.status === "planned")
          ? "Draft"
          : "Completed";
      }

      return {
        ...cls,
        classId,
        totalExams: classAssessments.length,
        totalStudents,
        evaluatedStudents,
        pendingStudents,
        passedStudents,
        failedStudents,
        passPercentage: Number(passPercentage),
        averagePercentage: Number(averagePercentage),
        topper,
        topThree,
        strongStudents,
        weakStudents,
        resultStatus,
      };
    });
  }, [classes, assessments, students]);

  const filteredData = useMemo(() => {
    if (!selectedClass) return classPerformance;
    return classPerformance.filter(c => String(c._id) === String(selectedClass));
  }, [classPerformance, selectedClass]);

  const sortedClasses = useMemo(() => {
    return [...filteredData].sort((a, b) => b.averagePercentage - a.averagePercentage);
  }, [filteredData]);

  const bestClass = sortedClasses.find(c => c.evaluatedStudents > 0);

  const columns = [
    { header: "Class", accessor: "name" },
    { header: "Students", accessor: "totalStudents" },
    { header: "Evaluated", accessor: "evaluatedStudents" },
    { 
      header: "Average %", 
      accessor: (row) => (
        <span className={`font-semibold ${
          row.averagePercentage >= 75 ? "text-green-600" :
          row.averagePercentage >= 50 ? "text-yellow-600" :
          "text-red-600"
        }`}>
          {row.averagePercentage}%
        </span>
      )
    },
    { 
      header: "Pass Rate", 
      accessor: (row) => `${row.passPercentage}%` 
    },
    {
      header: "Status",
      accessor: (row) => {
        const cls = row.resultStatus === "Draft"
          ? "bg-yellow-100 text-yellow-700"
          : row.resultStatus === "Completed"
            ? "bg-green-100 text-green-700"
            : "bg-gray-100 text-gray-700";

        return (
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${cls}`}>
            {row.resultStatus}
          </span>
        );
      }
    },
    {
      header: "Action",
      accessor: (row) => (
        <Button
          text="View Details"
          variant="primary"
          onClick={() => navigate(`${basePath}/result/${row._id}`)}
        />
      )
    }
  ];

  return (
    <div className="flex flex-col gap-3">
      <HeadingNav text="Exam Results & Analytics" />

      {/* Controls */}
      <div className="flex flex-wrap gap-2 items-center">
        <ClassSelect selectedClass={selectedClass} onClassChange={setSelectedClass} />
        {selectedClass && (
          <Button text="Clear Filter" variant="secondary" onClick={() => setSelectedClass("")} />
        )}
      </div>

      {/* Tab Buttons */}
      <div className="flex gap-2">
        <Button
          text="Overview"
          variant={activeTab === "overview" ? "accent" : "secondary"}
          onClick={() => setActiveTab("overview")}
        />
        <Button
          text="Class Comparison"
          variant={activeTab === "comparison" ? "accent" : "secondary"}
          onClick={() => setActiveTab("comparison")}
        />
      </div>

      {/* Overview Tab */}
      {activeTab === "overview" && (
        <>
          {/* Best Performing Class Banner */}
          {bestClass && (
            <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium opacity-90">Best Performing Class</h3>
                  <p className="text-3xl font-bold mt-1">{bestClass.name}</p>
                  <p className="text-green-100 mt-2">
                    Average: {bestClass.averagePercentage}% | Pass Rate: {bestClass.passPercentage}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm opacity-90">Top Student</p>
                  <p className="text-xl font-semibold">{bestClass.topper?.studentName || "N/A"}</p>
                  <p className="text-green-100">{bestClass.topper?.percentage?.toFixed(1) || "0.0"}%</p>
                </div>
              </div>
            </div>
          )}

          <Table columns={columns} data={filteredData} />
        </>
      )}

      {/* Class Comparison Tab */}
      {activeTab === "comparison" && (
        <div className="space-y-6">
          {/* Performance Ranking */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Class Performance Ranking</h3>
            <div className="space-y-3">
              {sortedClasses.map((cls, index) => (
                <div
                  key={cls._id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 ${
                    index === 0 ? "border-yellow-400 bg-yellow-50" :
                    index === 1 ? "border-gray-400 bg-gray-50" :
                    index === 2 ? "border-orange-400 bg-orange-50" :
                    "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl font-bold text-gray-400 w-8">
                      {index === 0 ? "#1" : index === 1 ? "#2" : index === 2 ? "#3" : `#${index + 1}`}
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-800">{cls.name}</h4>
                      <p className="text-sm text-gray-600">
                        {cls.totalStudents} students | {cls.evaluatedStudents} evaluated | {cls.totalExams} exams
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">{cls.averagePercentage}%</p>
                    <p className="text-xs text-gray-600">Pass Rate: {cls.passPercentage}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Chart */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Average Percentage Comparison</h3>
            <div className="space-y-3">
              {sortedClasses.map(cls => (
                <div key={cls._id}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">{cls.name}</span>
                    <span className="text-sm font-bold text-gray-900">{cls.averagePercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className={`h-4 rounded-full transition-all duration-500 ${
                        cls.averagePercentage >= 75 ? "bg-green-500" :
                        cls.averagePercentage >= 50 ? "bg-yellow-500" :
                        "bg-red-500"
                      }`}
                      style={{ width: `${cls.averagePercentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pass Rate Comparison */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Pass Rate Comparison</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {sortedClasses.map(cls => (
                <div key={cls._id} className="text-center p-4 bg-gray-50 rounded-lg border">
                  <h4 className="font-semibold text-gray-800 mb-2">{cls.name}</h4>
                  <div className="relative w-20 h-20 mx-auto mb-2">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="36" stroke="#e5e7eb" strokeWidth="8" fill="none" />
                      <circle
                        cx="40"
                        cy="40"
                        r="36"
                        stroke={cls.passPercentage >= 75 ? "#10b981" : cls.passPercentage >= 50 ? "#f59e0b" : "#ef4444"}
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${(cls.passPercentage / 100) * 226.19} 226.19`}
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-lg font-bold">{cls.passPercentage}%</span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-600">
                    {cls.passedStudents}/{cls.evaluatedStudents} passed
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ExamResult
