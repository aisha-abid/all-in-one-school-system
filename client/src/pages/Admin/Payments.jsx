import React from 'react'
import HeadingNav from '../../components/HeadingNav'
import Card from '../../components/Card'
import { useNavigate } from 'react-router-dom'

const Payments = () => {
    const navigate=useNavigate();
  return (
    <div className='flex flex-col gap-2'>
        <HeadingNav text="Payments"/>
        <div className='flex gap-6 p-10 flex-wrap text-dark'>
           < Card
        onClick={()=>navigate("/admin/student-fee")}
        title="Student Fee"
        icon={<svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
              <path d="M2 7l10-5 10 5-10 5L2 7zm0 4l10 5 10-5v6l-10 5-10-5v-6z"/>
            </svg>
}
description="Record student fee payments, track pending dues, discounts, fines and monthly fee status."
        />
        < Card
        onClick={()=>navigate("/admin/teacher-salary")}
        title="Faculty Salary"
        icon={<svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2a5 5 0 015 5v2h1a3 3 0 013 3v7a3 3 0 01-3 3H6a3 3 0 01-3-3v-7a3 3 0 013-3h1V7a5 5 0 015-5zm0 2a3 3 0 00-3 3v2h6V7a3 3 0 00-3-3z"/>
            </svg>
}
description="Manage teacher and staff salaries, mark paid/unpaid status and maintain salary records."
        />
        < Card
        onClick={()=>navigate("/admin/cashbook")}
        title="Cash Book"
        icon={<svg width="32" height="32" fill="currentColor" viewBox="0 0 24 24">
              <path d="M4 3h16v18H4V3zm2 2v14h12V5H6z"/>
              <path d="M8 9h8v2H8V9zm0 4h8v2H8v-2z"/>
            </svg>
}
description="Maintain school cash record with deposit, withdrawal and auto balance calculation."
        />
        </div>
           

    </div>
  )
}

export default Payments