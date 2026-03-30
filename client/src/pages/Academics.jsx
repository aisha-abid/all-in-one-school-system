import React from 'react'
import HeadingNav from '../components/HeadingNav'
import Card from '../components/Card'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const Academics = () => {
  const navigate=useNavigate();
  const user = useSelector(state => state.auth.user);
  const basePath = user?.role === "assistant" ? "/assistant" : "/admin";

  const academicCards = [
    {
      title: "Classes & Subjects",
      description: "Create classes, assign incharges, and organize subjects for every grade level.",
      onClick: () => navigate(`${basePath}/classes`),
      icon: (
        <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2L1 7l11 5 9-4.09V17h2V7L12 2z"></path>
          <path d="M11 12.98L3.5 9.36 3 9.59v2.65L11 16l8-3.76V9.53l-.5-.26L11 12.98z"></path>
        </svg>
      ),
    },
    {
      title: "Syllabus",
      description: "Upload, update, and review syllabus coverage class-wise throughout the term.",
      onClick: () => navigate(`${basePath}/syllabus`),
      icon: (
        <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 2H8a2 2 0 00-2 2v16a2 2 0 002 2h11V2zM8 20V4h9v16H8z"></path>
          <path d="M5 4H3v16a2 2 0 002 2h2v-2H5V4z"></path>
        </svg>
      ),
    },
    {
      title: "Timetable",
      description: "Build and update schedules for classes, teachers, and subject periods in one place.",
      onClick: () => navigate(`${basePath}/timetable`),
      icon: (
        <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
          <path d="M7 2v2H5a2 2 0 00-2 2v2h18V6a2 2 0 00-2-2h-2V2h-2v2H9V2H7z"></path>
          <path d="M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10H3zm5 3h4v4H8v-4z"></path>
        </svg>
      ),
    },
    {
      title: "Term Management",
      description: "Define term dates, manage planning windows, and keep academic timelines organized.",
      onClick: () => navigate(`${basePath}/term-management`),
      icon: (
        <svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
          <path d="M7 2v2H5a2 2 0 00-2 2v2h18V6a2 2 0 00-2-2h-2V2h-2v2H9V2H7z"></path>
          <path d="M3 10v10a2 2 0 002 2h14a2 2 0 002-2V10H3zm5 3h4v4H8v-4z"></path>
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(31,111,235,0.08),_transparent_28%),radial-gradient(circle_at_bottom_right,_rgba(243,176,74,0.12),_transparent_26%)]">
      <HeadingNav text="Manage Academics"/>
      <div className="px-4 pb-10 pt-4 sm:px-6 lg:px-10">
        <div className="mb-6 rounded-[28px] border border-white/60 bg-white/70 p-6 shadow-sm backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">Academic Workspace</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-secondary">Choose What You Want To Manage</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Organize classes, subjects, term structure, and teaching schedules from one clean academic control panel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          {academicCards.map((card) => (
            <Card
              key={card.title}
              title={card.title}
              description={card.description}
              icon={card.icon}
              onClick={card.onClick}
              variant="soft"
              className="min-h-[240px]"
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Academics
