import React from 'react'
import SideBar from '../components/SideBar'
import { Outlet } from 'react-router-dom'

const Layout = () => {
  return (
    <div className='app-shell'>
      <div className='flex min-h-screen'>
        <SideBar/>
        <main className='min-w-0 flex-1 px-3 pb-6 pt-3 ml-16 md:ml-[17rem] md:px-6 lg:px-8'>
          <Outlet/>
        </main>
      </div>
    </div>
  )
}

export default Layout
