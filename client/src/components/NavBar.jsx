import React, { useState } from 'react'
import { FaBars, FaTimes } from 'react-icons/fa'
import { FaGraduationCap } from 'react-icons/fa'
import Button from './Button'
import AuthForm from './AuthForm'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout } from '../features/auth/authSlice'
import { persistor } from '../app/store'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const { isAuthenticated } = useSelector((state) => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    persistor.purge()
    navigate('/')
  }

  return (
    <>
      <header className="sticky top-0 z-50 bg-light/95 backdrop-blur-lg border-b border-primary/10 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">

          <div className="flex items-center gap-2">
            <FaGraduationCap size={28} className="text-primary" />
            <span className="text-secondary font-bold text-lg">Edu<span className="text-primary">Manage</span></span>
          </div>

          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-secondary/70">
            <a href="#features" className="hover:text-primary transition-colors">Features</a>
            <a href="#modules" className="hover:text-primary transition-colors">Modules</a>
            <a href="#roles" className="hover:text-primary transition-colors">Roles</a>
          </nav>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Button text="Logout" variant="danger" size="md" onClick={handleLogout} />
            ) : (
              <Button text="Login to System" variant="primary" size="md" onClick={() => setShowAuth(true)} />
            )}
            <button
              className="lg:hidden w-10 h-10 rounded-full border border-primary/20 bg-white flex items-center justify-center text-secondary"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <FaTimes size={16} /> : <FaBars size={16} />}
            </button>
          </div>
        </div>

        {isOpen && (
          <div className="lg:hidden bg-secondary text-white px-6 py-4 flex flex-col gap-3 text-sm font-medium">
            <a href="#features" onClick={() => setIsOpen(false)} className="hover:text-accent transition-colors">Features</a>
            <a href="#modules" onClick={() => setIsOpen(false)} className="hover:text-accent transition-colors">Modules</a>
            <a href="#roles" onClick={() => setIsOpen(false)} className="hover:text-accent transition-colors">Roles</a>
          </div>
        )}
      </header>

      {showAuth && !isAuthenticated && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
          <div className="relative bg-white rounded-lg shadow-lg">
            <button
              onClick={() => setShowAuth(false)}
              className="absolute top-5 right-5 text-gray-500 hover:text-red-500 transition"
            >
              <FaTimes size={22} />
            </button>
            <AuthForm onClose={() => setShowAuth(false)} />
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar
