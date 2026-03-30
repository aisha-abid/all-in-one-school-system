// import React, {useState } from 'react'
import { useEffect } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import {ToastContainer} from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import HomePage from './pages/HomePage';
import Layout from './pages/Layout';
import AdminDashboard from './pages/Admin/AdminDashboard';
import Student from './pages/Student';
import Teacher from './pages/Teacher';
import Attendance from './pages/Attendance'
import Academics from './pages/Academics';
import ReportAnalytics from './pages/Admin/ReportAnalytics'
import StudentForm from './pages/StudentForm';
import TeacherForm from './pages/TeacherForm';
import Classes from './pages/Classes';
import StudentAttendance from './pages/StudentAttendance';
import TeacherAttendance from './pages/TeacherAttendance';
import TimeTableModule from './pages/TimeTableModule';
import SyllabusModule from './pages/SyllabusModule';
import ShowSyllabus from './pages/ShowSyllabus';
import TermManagement from './pages/TermManagement';
import Payments from './pages/Admin/Payments';
import StudentFee from './pages/Admin/StudentFee';
import ShowStudentFee from './pages/Admin/ShowStudentFee';
import TeacherSalary from './pages/Admin/TeacherSalary';
import ExamResult from './pages/ExamResult';
import AssessmentView from './pages/Admin/AssessmentView';
import ExamManagement from './pages/Admin/ExamManagement';
import ShowExam from './pages/ShowExam';
import ShowResults from './pages/ShowResults';
import ProtectedRoute from "./components/ProtectedRoute";
import TeacherProfile from "./pages/TeacherProfile";
import StockPage from "./pages/Admin/StockPage";
import StudentPurchasePage from "./pages/Admin/StudentPurchasePage";
import StockManage from "./pages/StockManage";
import Profile from "./pages/Admin/Profile";
import AssistantDashboard from "./pages/AssistantDashboard";
import Cashbook from "./pages/Admin/Cashbook";
import StudentAttendanceReport from "./pages/Admin/StudentAttendanceReport";
import TeacherAttendanceReport from "./pages/Admin/TeacherAttendanceReport";
import LeaveRecord from "./pages/LeaveRecord";
import { useDispatch } from "react-redux";
import { hydrateAuth } from "./features/auth/authSlice";

const App = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  return (
   
    <BrowserRouter>
    <Routes>
        <Route path="/" element={<HomePage/>}/>
        <Route path='/admin'
         element={
         <ProtectedRoute allowedRoles={["principal"]}>

           <Layout/>
         </ProtectedRoute>
         }
         >
        <Route index element={<AdminDashboard/>}/>
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path='student' element={<Student />}/>
        <Route path='addStudent' element={<StudentForm />}/> 
        <Route path='teacher/:id/profile' element={<TeacherProfile/>}/>
        <Route path='teacher' element={<Teacher/>}/>
        <Route path='addTeacher' element={<TeacherForm />}/> 
        <Route path='academic' element={<Academics/>}/>
        <Route path='classes' element={<Classes/>}/>
        <Route path='attendance' element={<Attendance/>}/>
        <Route path='student-attendance' element={<StudentAttendance/>}/>
        <Route path="student-attendance-report" element={<StudentAttendanceReport/>}/>
        <Route path='teacher-attendance' element={<TeacherAttendance/>}/>
        <Route path='teacher-attendance-report' element={<TeacherAttendanceReport/>}/>
        <Route path='leave-record' element={<LeaveRecord/>}/>
        
        
        <Route path='timetable' element={<TimeTableModule/>}/>
        <Route path='syllabus' element={<SyllabusModule/>}/>
        <Route path='syllabus/:classId' element={<ShowSyllabus/>}/>
        <Route path='assessment' element={<AssessmentView/>}/>
        <Route path='exam' element={<ExamManagement/>}/>
        <Route path='exam/:classId' element={<ShowExam/>}/>
        <Route path='result' element={<ExamResult/>}/>
        <Route path='result/:classId' element={<ShowResults/>}/>
        <Route path='term-management' element={<TermManagement/>}/>
        <Route path='payment' element={<Payments/>}/>
        <Route path='stock-manage' element={<StockManage/>}/>
        <Route path='stock' element={<StockPage/>}/>
        <Route path='student-purchase' element={<StudentPurchasePage/>}/>
        <Route path='student-fee' element={<StudentFee/>}/>
        <Route path='student-fee/:classId' element={<ShowStudentFee/>}/>
        <Route path='cashbook' element={<Cashbook/>}/>
        
        <Route path='teacher-salary' element={<TeacherSalary/>}/>
        <Route path='analytics' element={<ReportAnalytics/>}/>
        <Route path='profile' element={<Profile/>}/> 
      </Route>
      <Route path="/unauthorized" element={<h1>Access Denied</h1>} />
      <Route
        path="/assistant"
        element={
          <ProtectedRoute allowedRoles={["assistant"]}>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AssistantDashboard />} />
        <Route path='student' element={<Student />}/>
        <Route path='teacher' element={<Teacher />}/>
        <Route path='teacher/:id/profile' element={<TeacherProfile/>}/>
        <Route path='addStudent' element={<StudentForm />}/>
        <Route path='addTeacher' element={<TeacherForm />}/>
        <Route path='academic' element={<Academics/>}/>
        <Route path='classes' element={<Classes/>}/>
        <Route path='attendance' element={<Attendance />}/>
        <Route path='student-attendance' element={<StudentAttendance />}/>
        <Route path="student-attendance-report" element={<StudentAttendanceReport/>}/>
        <Route path='teacher-attendance' element={<TeacherAttendance />}/>
        <Route path='teacher-attendance-report' element={<TeacherAttendanceReport/>}/>
        <Route path='leave-record' element={<LeaveRecord/>}/>
        <Route path='timetable' element={<TimeTableModule />}/>
        <Route path='syllabus' element={<SyllabusModule />}/>
        <Route path='syllabus/:classId' element={<ShowSyllabus/>}/>
        <Route path='assessment' element={<AssessmentView/>}/>
        <Route path='exam' element={<ExamManagement/>}/>
        <Route path='exam/:classId' element={<ShowExam/>}/>
        <Route path='stock-manage' element={<StockManage/>}/>
        <Route path='stock' element={<StockPage/>}/>
        <Route path='student-purchase' element={<StudentPurchasePage />}/>
        <Route path='result' element={<ExamResult />}/>
        <Route path='result/:classId' element={<ShowResults />}/>
      </Route>
      <Route path="*" element={<h1>404 - Page Not Found</h1>} />


    </Routes>

    <ToastContainer
    position="top-right"
    autoClose={2500}
    hideProgressBar={false}
    newestOnTop
    closeOnClick
    pauseOnHover
    theme="colored"/>
    </BrowserRouter>
   
  )
}

export default App
