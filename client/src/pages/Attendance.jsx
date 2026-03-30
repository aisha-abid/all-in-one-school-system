import React from 'react'
import HeadingNav from '../components/HeadingNav'
import Card from '../components/Card'
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

const Attendance = () => {
  const navigate=useNavigate();
  const user = useSelector(state => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";
  return (
    <div>
      <HeadingNav text="Attendance Management System"/>
      <div className='flex gap-6 p-10 flex-wrap text-dark'>
      <Card title="Student" description="Mark daily attendance of all students in each class."
      icon={
  <svg width="32" height="32" fill="none" stroke="currentColor" 
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
       viewBox="0 0 24 24">
    <path d="M22 10L12 5 2 10l10 5 10-5z"></path>
    <path d="M6 12v5c0 1.1 2.7 2 6 2s6-.9 6-2v-5"></path>
  </svg>
}
onClick={()=>navigate(`${basePath}/student-attendance`)}/>
      <Card title="Teacher" description="Record attendance for all teachers and staff members."
      icon={
  <svg width="32" height="32" fill="none" stroke="currentColor" 
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
       viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M12 17v4"></path>
    <path d="M8 21h8"></path>
    <path d="M7 7h10"></path>
    <path d="M7 11h6"></path>
  </svg>
}
onClick={()=>navigate(`${basePath}/teacher-attendance`)}
/>
<Card title="Leave" description="Leave Record of all teachers and Students"
      icon={
  <svg width="32" height="32" fill="none" stroke="currentColor" 
       strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" 
       viewBox="0 0 24 24">
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
    <path d="M12 17v4"></path>
    <path d="M8 21h8"></path>
    <path d="M7 7h10"></path>
    <path d="M7 11h6"></path>
  </svg>
}
onClick={()=>navigate(`${basePath}/leave-record`)}
/>
      </div>
    </div>
  )
}

export default Attendance
