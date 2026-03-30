import React from 'react'
import { FaGraduationCap } from 'react-icons/fa'
import myLogo from '../assets/images/mylogo.svg'
import Button from './Button'

const CTA = ({ onLogin }) => {
  return (
    <>
      <section className="bg-secondary px-6 py-20 text-center">
        <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
          Ready to Digitalize Your School?
        </h2>
        <p className="text-white/60 text-sm mb-8 max-w-md mx-auto leading-relaxed">
          Say goodbye to registers and spreadsheets. Start managing smarter today.
        </p>
        <Button text="Get Started Now" variant="accent" size="lg" onClick={onLogin} />
      </section>

      <footer className="bg-light border-t border-primary/10 px-6 py-5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center gap-2">
            <FaGraduationCap size={28} className="text-primary shrink-0" />
            <span className="text-secondary font-semibold text-sm">
              Edu<span className="text-primary">Manage</span>
            </span>
          </div>
          <p className="text-xs text-gray-400">
            &copy; {new Date().getFullYear()} EduManage - All-in-One School System
          </p>
          <div className="flex items-center gap-3 rounded-2xl border border-primary/15 bg-white px-3 py-2 shadow-sm shadow-primary/5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/8 ring-1 ring-primary/10">
              <img
                src={myLogo}
                alt="Ayesha Naz logo"
                className="h-7 w-7 object-contain"
              />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/60">
                Developed by
              </p>
              <p className="text-sm font-semibold text-secondary">
                Ayesha Naz
              </p>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}

export default CTA
