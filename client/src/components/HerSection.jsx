import React from 'react'
import Button from './Button'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'

const HerSection = () => {
  const navigate = useNavigate()
  const { isAuthenticated, user, authChecked } = useSelector((state) => state.auth)

  const handleGetStarted = () => {
    if (!authChecked) {
      return
    }

    if (!isAuthenticated) {
      navigate('/')
      return
    }
    if (user?.role === 'principal') {
      navigate('/admin')
      return
    }
    navigate('/assistant')
  }

  return (
    <section className="bg-light px-6 py-15 text-center">

      <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-xs font-medium px-4 py-2 rounded-full mb-6">
        ✦ All-in-One School Management System
      </div>

      <h1 className="text-4xl md:text-5xl font-bold text-secondary leading-tight mb-5">
        Run Your School <br />
        <span className="text-primary">Without the Paperwork</span>
      </h1>

      <p className="text-gray-500 text-base md:text-lg max-w-xl mx-auto leading-relaxed mb-10">
        A complete digital solution for small and medium schools — manage attendance, fees,
        salaries, academics, and student progress from one secure platform.
      </p>

      <div className="flex gap-4 justify-center flex-wrap mb-14">
        <Button text="Get Started" variant="primary" size="lg" onClick={handleGetStarted} />
      </div>

      <div className="flex gap-4 justify-center flex-wrap">
        {[
          { dot: 'bg-primary', label: 'Principal', sub: 'Full system control' },
          { dot: 'bg-accent', label: 'Assistant', sub: 'Day-to-day operations' },
          { dot: 'bg-highlight', label: 'Secure & Digital', sub: 'JWT authenticated' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-3 bg-white border border-gray-100 rounded-2xl px-5 py-3 shadow-sm">
            <div className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
            <div className="text-left">
              <p className="text-sm font-semibold text-secondary">{item.label}</p>
              <p className="text-xs text-gray-400">{item.sub}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HerSection
