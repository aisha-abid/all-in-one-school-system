import React, { useEffect, useMemo, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import Table from '../components/Table'
import Button from '../components/Button'
import MarksModal from '../components/MarksModal'
import { fetchStudents } from '../features/studentThunk'
import { fetchAssessments } from '../features/assessmentThunk'
import { fetchClasses } from '../features/classThunks'
import { fetchSubjects } from '../features/subjectThunk'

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

const ShowResults = () => {
    const {classId}=useParams();
    const dispatch=useDispatch();
    const classes=useSelector(state=>state.classes.classes);
    const subjects=useSelector(state=>state.subjects.subjectsByClass);
    const students=useSelector(state=>state.students.list);
    const assessments = useSelector(state => state.assessments.list);
    
    const [selectedStudent,setSelectedStudent]=useState(null);
    const [openModal,setOpenModal]=useState(false);
    const [activeTab, setActiveTab] = useState("results"); // results, analytics

    const openMarksModal=(student)=>{
      setSelectedStudent(student);
      setOpenModal(true);
    }

    useEffect(()=>{
      dispatch(fetchStudents());
      dispatch(fetchClasses());
      dispatch(fetchSubjects());
      dispatch(fetchAssessments({ classId, type: "", month: "", term: "" }));
    },[dispatch, classId])

   const cls=classes.find(
        c=>String(c._id)===String(classId) 
       );

    const classStudents=students.filter(
      s=>String(s.studentClass?._id || s.studentClass) === String(classId)
    );

    const classAssessments = assessments.filter(
      a => String(a.classId)=== String(classId)
    )
    const completedAssessments = classAssessments.filter(a => a.status === "completed");

    // ========== CALCULATE RESULTS WITH POSITIONS ==========
    const tableData = useMemo(() => {
      const data = classStudents.map(st => {
        let totalObtained = 0;
        let totalPossible = 0;
        let absentCount = 0;
        let completedCount = 0;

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
        const percentage = isEvaluated
          ? ((totalObtained / totalPossible) * 100).toFixed(1)
          : 0;

        let status = "Pending";
        if (isEvaluated) {
          if (absentCount === completedCount) {
            status = "Absent";
          } else if (Number(percentage) >= 50) {
            status = "Pass";
          } else {
            status = "Fail";
          }
        }

        return {
          ...st,
          total: totalObtained || 0,
          totalPossible,
          percentage: Number(percentage),
          isEvaluated,
          absentCount,
          completedCount,
          status
        };
      });

      data.sort((a, b) => {
        const statusOrder = { Pass: 0, Fail: 1, Absent: 2, Pending: 3 };
        if (statusOrder[a.status] !== statusOrder[b.status]) {
          return statusOrder[a.status] - statusOrder[b.status];
        }
        return b.percentage - a.percentage;
      });

      let currentPosition = 0;
      let previousPercentage = null;
      data.forEach((student, index) => {
        if (student.status !== "Pass") {
          student.position = null;
          return;
        }

        if (currentPosition === 0) {
          currentPosition = 1;
          student.position = 1;
          previousPercentage = student.percentage;
          return;
        }
        if (student.percentage === previousPercentage) {
          student.position = currentPosition;
        } else {
          currentPosition += 1;
          student.position = currentPosition;
          previousPercentage = student.percentage;
        }
      });

      return data;
    }, [classStudents, classAssessments]);

    // ========== ANALYTICS CALCULATIONS ==========
    const analytics = useMemo(() => {
      const totalStudents = tableData.length;
      const evaluatedStudents = tableData.filter(s => s.isEvaluated).length;
      const passedStudents = tableData.filter(s => s.status === "Pass").length;
      const failedStudents = tableData.filter(s => s.status === "Fail").length;
      const absentStudents = tableData.filter(s => s.status === "Absent").length;
      const pendingStudents = tableData.filter(s => s.status === "Pending").length;
      const passPercentage = evaluatedStudents > 0 
        ? ((passedStudents / evaluatedStudents) * 100).toFixed(1)
        : 0;

      const toppers = tableData.filter(s => s.status === "Pass" && s.position <= 3);
      
      const averagePercentage = evaluatedStudents > 0
        ? (
            tableData
              .filter(s => s.isEvaluated)
              .reduce((sum, s) => sum + s.percentage, 0) / evaluatedStudents
          ).toFixed(1)
        : 0;

      const strongStudents = tableData.filter(s => s.isEvaluated && s.percentage >= 75).length;
      const averageStudents = tableData.filter(s => s.isEvaluated && s.percentage >= 50 && s.percentage < 75).length;
      const weakStudents = tableData.filter(s => s.isEvaluated && s.percentage < 50).length;

      return {
        totalStudents,
        evaluatedStudents,
        pendingStudents,
        absentStudents,
        passedStudents,
        failedStudents,
        passPercentage,
        toppers,
        averagePercentage,
        strongStudents,
        averageStudents,
        weakStudents
      };
    }, [tableData]);

    const columns=useMemo(()=>{
      const baseColumns=[
        {
          header:"Position",
          accessor: (row) => {
            const medal = row.position === 1 ? "🥇" : row.position === 2 ? "🥈" : row.position === 3 ? "🥉" : "";
            return (
              <span className="font-semibold">
                {row.position ? `${medal} ${row.position}` : "-"}
              </span>
            );
          }
        },
        {header:"Student Name",accessor:"studentName"},
      ];
      
      const subjectColumns = classAssessments.map(a => {
        const classObj=subjects.find(
          s=> String(s.classId) === String(classId)
        );

        const subject=classObj?.subjects.find(
          sub=> sub.name === a.subject
        )

        return {
          header: `${subject?.name || a.subject} (${a.marks})`,
          accessor: (row) => {
            const obtained = getStudentMark(row.marks, a._id)
            if (a.status !== "completed") return "-"
            return isMissingMark(obtained) ? "Absent" : obtained
          }
        };
      });

      const endColumns=[
        {
          header:"Total",
          accessor: (row) => row.isEvaluated ? `${row.total}/${row.totalPossible}` : "-"
        },
        {
          header:"Percentage",
          accessor: (row) => (
            <span className={`font-semibold ${
              !row.isEvaluated ? "text-gray-500" :
              row.percentage >= 75 ? "text-green-600" :
              row.percentage >= 50 ? "text-yellow-600" :
              "text-red-600"
            }`}>
              {row.isEvaluated ? `${row.percentage}%` : "-"}
            </span>
          )
        },
        {
          header:"Status",
          accessor: (row) => (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
              row.status === "Pass"
                ? "bg-green-100 text-green-700"
                : row.status === "Fail"
                  ? "bg-red-100 text-red-700"
                  : row.status === "Absent"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-gray-100 text-gray-700"
            }`}>
              {row.status}
            </span>
          )
        },
        {
          header:"Action",
          accessor:(row)=>{
            const hasAnyCompleted = completedAssessments.length > 0;
            const hasSavedMarks = completedAssessments.some((a) => {
              const val = getStudentMark(row.marks, a._id);
              return val !== undefined && val !== null && val !== "";
            });
            return (
              <Button
                text={!hasAnyCompleted ? "Await Exams" : hasSavedMarks ? "Edit Marks" : "Add Marks"}
                variant={!hasAnyCompleted ? "secondary" : "primary"}
                disabled={!hasAnyCompleted}
                onClick={()=>openMarksModal(row)}
              />
            );
          }
        }  
      ];
      return [...baseColumns,...subjectColumns,...endColumns];
    },[classId,classAssessments,completedAssessments,subjects]);

  return (
    <div className="flex flex-col gap-3">
      <HeadingNav text={`${cls?.name || "Class"} Results`}/>

      {/* Tab Buttons */}
      <div className="flex gap-2">
        <Button
          text="Results Table"
          variant={activeTab === "results" ? "accent" : "secondary"}
          onClick={() => setActiveTab("results")}
        />
        <Button
          text="Analytics"
          variant={activeTab === "analytics" ? "accent" : "secondary"}
          onClick={() => setActiveTab("analytics")}
        />
      </div>

      {/* Results Table */}
      {activeTab === "results" && (
        <>
          {/* Quick Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h3 className="text-xs font-medium text-blue-700">Total Students</h3>
              <p className="text-2xl font-bold text-blue-900">{analytics.totalStudents}</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="text-xs font-medium text-green-700">Passed</h3>
              <p className="text-2xl font-bold text-green-900">{analytics.passedStudents}</p>
            </div>
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h3 className="text-xs font-medium text-red-700">Failed</h3>
              <p className="text-2xl font-bold text-red-900">{analytics.failedStudents}</p>
            </div>
            <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
              <h3 className="text-xs font-medium text-amber-700">Absent</h3>
              <p className="text-2xl font-bold text-amber-900">{analytics.absentStudents}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <h3 className="text-xs font-medium text-gray-700">Pending</h3>
              <p className="text-2xl font-bold text-gray-900">{analytics.pendingStudents}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
              <h3 className="text-xs font-medium text-purple-700">Pass %</h3>
              <p className="text-2xl font-bold text-purple-900">{analytics.passPercentage}%</p>
            </div>
          </div>

          <Table columns={columns} data={tableData}/>
        </>
      )}

      {/* Analytics Tab */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          
          {/* Toppers Section */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">🏆 Top Performers</h3>
            <div className="grid grid-cols-3 gap-4">
              {analytics.toppers.map((student) => (
                <div 
                  key={student._id}
                  className={`p-4 rounded-lg border-2 ${
                    student.position === 1 ? "border-yellow-400 bg-yellow-50" :
                    student.position === 2 ? "border-gray-400 bg-gray-50" :
                    student.position === 3 ? "border-orange-400 bg-orange-50" :
                    "border-blue-300 bg-blue-50"
                  }`}
                >
                  <div className="text-3xl mb-2">
                    {student.position === 1 ? "🥇" : student.position === 2 ? "🥈" : student.position === 3 ? "🥉" : "🏅"}
                  </div>
                  <h4 className="font-semibold text-gray-800">{student.studentName}</h4>
                  <p className="text-2xl font-bold text-gray-900">{student.percentage}%</p>
                  <p className="text-sm text-gray-600">{student.total}/{student.totalPossible} marks</p>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Distribution */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Performance Distribution</h3>
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="text-4xl mb-2">💪</div>
                <h4 className="font-semibold text-green-800">Strong</h4>
                <p className="text-3xl font-bold text-green-900">{analytics.strongStudents}</p>
                <p className="text-xs text-gray-600">75% and above</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="text-4xl mb-2">👍</div>
                <h4 className="font-semibold text-yellow-800">Average</h4>
                <p className="text-3xl font-bold text-yellow-900">{analytics.averageStudents}</p>
                <p className="text-xs text-gray-600">50% - 74%</p>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="text-4xl mb-2">📚</div>
                <h4 className="font-semibold text-red-800">Needs Attention</h4>
                <p className="text-3xl font-bold text-red-900">{analytics.weakStudents}</p>
                <p className="text-xs text-gray-600">Below 50%</p>
              </div>
            </div>
          </div>

          {/* Class Average */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📈 Class Performance</h3>
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Average Percentage</span>
              <span className="text-2xl font-bold text-blue-600">{analytics.averagePercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-6">
              <div 
                className="bg-blue-600 h-6 rounded-full transition-all duration-500"
                style={{width: `${analytics.averagePercentage}%`}}
              />
            </div>
          </div>

          {/* Pass/Fail Chart */}
          <div className="bg-white p-6 rounded-lg border shadow-sm">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">✅ Pass/Fail Ratio</h3>
            <div className="flex gap-4">
              <div 
                className="bg-green-500 h-20 rounded-lg flex items-center justify-center text-white font-bold text-xl transition-all duration-500"
                style={{width: `${analytics.passPercentage}%`}}
              >
                {analytics.passPercentage}% Pass
              </div>
              <div 
                className="bg-red-500 h-20 rounded-lg flex items-center justify-center text-white font-bold text-xl transition-all duration-500"
                style={{width: `${100 - analytics.passPercentage}%`}}
              >
                {(100 - analytics.passPercentage).toFixed(1)}% Fail
              </div>
            </div>
          </div>

        </div>
      )}

      {openModal && selectedStudent && (
        <MarksModal
          student={selectedStudent}
          assessments={completedAssessments}
          onClose={()=>setOpenModal(false)}
        />
      )}
    </div>
  )
}

export default ShowResults
