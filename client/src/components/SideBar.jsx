import React from 'react'
import { NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FiBookOpen,
  FiCalendar,
  FiClipboard,
  FiDollarSign,
  FiGrid,
  FiUser,
  FiUserCheck
} from "react-icons/fi";

const SideBar = () => {

  const { user } = useSelector((state) => state.auth);

  const adminSideBarLinks = [
    { name:"Dashboard", path:"/admin", icon:<FiGrid className='w-6 h-6'/> },
    { name:"Academics", path:"/admin/academic", icon:<FiBookOpen className='w-6 h-6'/> },
    { name:"Assessments", path:"/admin/assessment", icon:<FiClipboard className='w-6 h-6'/> },
    { name:"Attendance", path:"/admin/attendance", icon:<FiCalendar className='w-6 h-6'/> },
    { name:"Payments", path:"/admin/payment", icon:<FiDollarSign className='w-6 h-6'/> },
    { name:"Stock", path:"/admin/stock-manage", icon:<FiClipboard className='w-6 h-6'/> },
    { name:"Student", path:"/admin/student", icon:<FiUser className='w-6 h-6'/> },
    { name:"Teacher", path:"/admin/teacher", icon:<FiUserCheck className='w-6 h-6'/> },
    { name:"Profile", path:"/admin/profile", icon:<FiUser className='w-6 h-6'/> },
  ];

  const assistantSideBarLinks = [
    { name:"Dashboard", path:"/assistant", icon:<FiGrid className='w-6 h-6'/> },
    { name:"Student", path:"/assistant/student", icon:<FiUser className='w-6 h-6'/> },
    { name:"Teacher", path:"/assistant/teacher", icon:<FiUserCheck className='w-6 h-6'/> },
    { name:"Academics", path:"/assistant/academic", icon:<FiBookOpen className='w-6 h-6'/> },
    { name:"Attendance", path:"/assistant/attendance", icon:<FiCalendar className='w-6 h-6'/> },
    { name:"Assessments", path:"/assistant/assessment", icon:<FiClipboard className='w-6 h-6'/> },
    { name:"Stock", path:"/assistant/stock-manage", icon:<FiClipboard className='w-6 h-6'/> },
  ];

  // 🔥 Role-based selection
  const sideBarLinks =
    user?.role === "principal"
      ? adminSideBarLinks
      : assistantSideBarLinks;

  return (
    <aside className='fixed inset-y-0 left-0 z-40 flex w-16 flex-col border-r border-primary/10 bg-secondary px-2 py-4 text-base text-white shadow-xl transition-all duration-300 md:w-[17rem] md:px-3'>
      <div className='mb-4 hidden px-3 md:block'>
        <p className='text-xs font-semibold uppercase tracking-[0.24em] text-white/45'>School Panel</p>
        <p className='mt-1 text-lg font-bold text-white'>{user?.role === "principal" ? "Admin" : "Assistant"}</p>
      </div>
      {sideBarLinks.map((item,index)=>(
        <NavLink
          to={item.path}
          key={index}
          end={item.path === "/admin" || item.path === "/assistant"}
          className={({isActive})=>`mb-1 flex items-center gap-3 rounded-2xl px-3 py-3 transition-all duration-200 md:px-4 ${
            isActive
              ? "bg-accent text-secondary shadow-md"
              : "text-white/72 hover:bg-white/8 hover:text-white"
          }`}
        >
          {item.icon}
          <p className='hidden text-sm font-medium md:block'>{item.name}</p>
        </NavLink>
      ))}
    </aside>
  )
}

export default SideBar
