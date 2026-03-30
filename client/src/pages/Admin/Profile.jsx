import React, { useEffect, useState } from "react"
import { toast } from "react-toastify"
import { getMyProfile, updateProfile, changePassword, getAssistants, createAssistant, toggleAssistantStatus, deleteAssistant } from "../../api/authApi"
import HeadingNav from "../../components/HeadingNav"
import Button from "../../components/Button"
import DeleteModal from "../../components/DeleteModal"
import { FaUser, FaLock, FaUserShield, FaEye, FaEyeSlash, FaTrash, FaToggleOn, FaToggleOff } from "react-icons/fa"

const inputCls = "border border-gray-200 px-3 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition bg-gray-50 focus:bg-white w-full"
const errorCls = "border-red-400 focus:ring-red-200"

const Profile = () => {
  const [activeTab, setActiveTab] = useState("personal")

  // ── Profile ──
  const [profile,       setProfile]       = useState({ name: "", email: "" })
  const [profileErrors, setProfileErrors] = useState({})

  // ── Password ──
  const [passwordData,   setPasswordData]   = useState({ currentPassword: "", newPassword: "", confirmPassword: "" })
  const [passwordErrors, setPasswordErrors] = useState({})
  const [showPass,       setShowPass]       = useState({ current: false, new: false, confirm: false })

  // ── Assistants ──
  const [assistants,        setAssistants]        = useState([])
  const [assistantForm,     setAssistantForm]     = useState({ name: "", email: "", password: "" })
  const [assistantErrors,   setAssistantErrors]   = useState({})
  const [showAssistantPass, setShowAssistantPass] = useState(false)

  // ── Delete modal ──
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteId,   setDeleteId]   = useState(null)

  // ── Fetch ──
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return
      const { data } = await getMyProfile()
      setProfile({ name: data.name, email: data.email })
    } catch (err) {
      const status = err?.response?.status
      if (status === 401) {
        toast.error("Session expired. Please log in again.")
        return
      }
      toast.error("Failed to load profile")
    }
  }

  const fetchAssistants = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) return
      const { data } = await getAssistants()
      setAssistants(data)
    } catch (err) {
      const status = err?.response?.status
      if (status === 401) {
        toast.error("Session expired. Please log in again.")
        return
      }
      toast.error("Failed to load assistants")
    }
  }

  useEffect(() => {
    fetchProfile()
    fetchAssistants()
  }, [])

  // ══════════════════════════════════
  // VALIDATIONS
  // ══════════════════════════════════
  const validateProfile = () => {
    const e = {}
    if (!profile.name?.trim())        e.name  = "Name is required"
    else if (profile.name.length < 3) e.name  = "Name must be at least 3 characters"
    if (!profile.email?.trim())       e.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email))
                                      e.email = "Enter a valid email"
    setProfileErrors(e)
    return Object.keys(e).length === 0
  }

  const validatePassword = () => {
    const e = {}
    if (!passwordData.currentPassword)
      e.currentPassword = "Current password is required"

    if (!passwordData.newPassword)
      e.newPassword = "New password is required"
    else if (passwordData.newPassword.length < 6)
      e.newPassword = "Password must be at least 6 characters"
    else if (!/[A-Z]/.test(passwordData.newPassword))
      e.newPassword = "Must contain at least one uppercase letter"
    else if (!/[0-9]/.test(passwordData.newPassword))
      e.newPassword = "Must contain at least one number"

    if (!passwordData.confirmPassword)
      e.confirmPassword = "Please confirm your password"
    else if (passwordData.newPassword !== passwordData.confirmPassword)
      e.confirmPassword = "Passwords do not match"

    setPasswordErrors(e)
    return Object.keys(e).length === 0
  }

  const validateAssistant = () => {
    const e = {}
    if (!assistantForm.name?.trim())        e.name     = "Name is required"
    if (!assistantForm.email?.trim())       e.email    = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(assistantForm.email))
                                            e.email    = "Enter a valid email"
    if (!assistantForm.password)            e.password = "Password is required"
    else if (assistantForm.password.length < 6)
                                            e.password = "Minimum 6 characters"
    setAssistantErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Password strength ──
  const getStrength = (pass) => {
    if (!pass) return { level: 0, label: "", color: "" }
    let score = 0
    if (pass.length >= 6)              score++
    if (pass.length >= 10)             score++
    if (/[A-Z]/.test(pass))           score++
    if (/[0-9]/.test(pass))           score++
    if (/[^A-Za-z0-9]/.test(pass))   score++
    if (score <= 1) return { level: 1, label: "Weak",   color: "bg-red-400" }
    if (score <= 2) return { level: 2, label: "Fair",   color: "bg-yellow-400" }
    if (score <= 3) return { level: 3, label: "Good",   color: "bg-blue-400" }
    return              { level: 4, label: "Strong", color: "bg-green-500" }
  }
  const strength = getStrength(passwordData.newPassword)

  // ══════════════════════════════════
  // HANDLERS
  // ══════════════════════════════════
  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    if (!validateProfile()) return
    try {
      await updateProfile(profile)
      toast.success("Profile updated successfully!")
      fetchProfile()
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update profile")
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (!validatePassword()) return
    try {
      await changePassword({ currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword })
      toast.success("Password changed successfully!")
      setPasswordData({ currentPassword: "", newPassword: "", confirmPassword: "" })
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to change password")
    }
  }

  const handleCreateAssistant = async (e) => {
    e.preventDefault()
    if (!validateAssistant()) return
    try {
      await createAssistant(assistantForm)
      toast.success("Assistant created successfully!")
      setAssistantForm({ name: "", email: "", password: "" })
      fetchAssistants()
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create assistant")
    }
  }

  const handleToggle = async (id) => {
    try {
      await toggleAssistantStatus(id)
      fetchAssistants()
      toast.success("Status updated!")
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to update status")
    }
  }

  const handleDeleteConfirm = async () => {
    try {
      await deleteAssistant(deleteId)
      toast.success("Assistant deleted!")
      fetchAssistants()
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to delete")
    } finally {
      setDeleteOpen(false)
      setDeleteId(null)
    }
  }

  // ── Avatar initials ──
  const initials = profile.name?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?"

  // ── Tab button ──
  const Tab = ({ id, icon, label }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all
        ${activeTab === id
          ? "bg-primary text-white shadow-sm"
          : "bg-white text-gray-500 border border-gray-200 hover:text-primary hover:border-primary/40"}`}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  )

  // ── Input error helper ──
  const ErrMsg = ({ msg }) => msg
    ? <p className="text-red-500 text-xs mt-0.5">{msg}</p>
    : null

  return (
    <div className="flex flex-col gap-4 min-h-screen bg-gray-50">
      <HeadingNav text="Profile Settings" />

      <div className="max-w-2xl mx-auto w-full px-4 flex flex-col gap-5 pb-10">

        {/* Profile header card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
            {initials}
          </div>
          <div>
            <h2 className="text-lg font-bold text-gray-800">{profile.name || "—"}</h2>
            <p className="text-sm text-gray-400">{profile.email || "—"}</p>
            <span className="mt-1 inline-block text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
              Principal
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 flex-wrap">
          <Tab id="personal"   icon={<FaUser size={13}/>}      label="Personal Info" />
          <Tab id="password"   icon={<FaLock size={13}/>}       label="Change Password" />
          <Tab id="assistants" icon={<FaUserShield size={13}/>} label="Assistants" />
        </div>

        {/* ── TAB: PERSONAL INFO ── */}
        {activeTab === "personal" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Personal Information</h3>
            <form onSubmit={handleProfileUpdate} noValidate className="flex flex-col gap-4">

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Full Name</label>
                <input type="text" placeholder="Your name"
                  value={profile.name}
                  onChange={e => { setProfile({ ...profile, name: e.target.value }); setProfileErrors({}) }}
                  className={`${inputCls} ${profileErrors.name ? errorCls : ""}`}
                />
                <ErrMsg msg={profileErrors.name} />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Email</label>
                <input type="email" placeholder="Your email"
                  value={profile.email}
                  onChange={e => { setProfile({ ...profile, email: e.target.value }); setProfileErrors({}) }}
                  className={`${inputCls} ${profileErrors.email ? errorCls : ""}`}
                />
                <ErrMsg msg={profileErrors.email} />
              </div>

              <div className="flex justify-end">
                <Button text="Save Changes" variant="primary" size="sm" type="submit" />
              </div>
            </form>
          </div>
        )}

        {/* ── TAB: CHANGE PASSWORD ── */}
        {activeTab === "password" && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-gray-700 mb-4">Change Password</h3>
            <form onSubmit={handlePasswordChange} noValidate className="flex flex-col gap-4">

              {/* Current Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Current Password</label>
                <div className="relative">
                  <input type={showPass.current ? "text" : "password"}
                    placeholder="Current password"
                    value={passwordData.currentPassword}
                    onChange={e => { setPasswordData({ ...passwordData, currentPassword: e.target.value }); setPasswordErrors({}) }}
                    className={`${inputCls} pr-10 ${passwordErrors.currentPassword ? errorCls : ""}`}
                  />
                  <button type="button" onClick={() => setShowPass(p => ({ ...p, current: !p.current }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass.current ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                  </button>
                </div>
                <ErrMsg msg={passwordErrors.currentPassword} />
              </div>

              {/* New Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">New Password</label>
                <div className="relative">
                  <input type={showPass.new ? "text" : "password"}
                    placeholder="Min 6 chars, 1 uppercase, 1 number"
                    value={passwordData.newPassword}
                    onChange={e => { setPasswordData({ ...passwordData, newPassword: e.target.value }); setPasswordErrors({}) }}
                    className={`${inputCls} pr-10 ${passwordErrors.newPassword ? errorCls : ""}`}
                  />
                  <button type="button" onClick={() => setShowPass(p => ({ ...p, new: !p.new }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass.new ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                  </button>
                </div>
                <ErrMsg msg={passwordErrors.newPassword} />

                {/* Strength bar */}
                {passwordData.newPassword.length > 0 && (
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex gap-1 flex-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-all
                          ${i <= strength.level ? strength.color : "bg-gray-100"}`} />
                      ))}
                    </div>
                    <span className="text-xs text-gray-400 font-medium">{strength.label}</span>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Confirm Password</label>
                <div className="relative">
                  <input type={showPass.confirm ? "text" : "password"}
                    placeholder="Re-enter new password"
                    value={passwordData.confirmPassword}
                    onChange={e => { setPasswordData({ ...passwordData, confirmPassword: e.target.value }); setPasswordErrors({}) }}
                    className={`${inputCls} pr-10 ${passwordErrors.confirmPassword ? errorCls : ""}`}
                  />
                  <button type="button" onClick={() => setShowPass(p => ({ ...p, confirm: !p.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                    {showPass.confirm ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                  </button>
                </div>
                <ErrMsg msg={passwordErrors.confirmPassword} />
              </div>

              <div className="flex justify-end">
                <Button text="Change Password" variant="primary" size="sm" type="submit" />
              </div>
            </form>
          </div>
        )}

        {/* ── TAB: ASSISTANTS ── */}
        {activeTab === "assistants" && (
          <div className="flex flex-col gap-4">

            {/* Create form */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-sm font-bold text-gray-700 mb-4">Create New Assistant</h3>
              <form onSubmit={handleCreateAssistant} noValidate className="flex flex-col gap-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Name</label>
                    <input type="text" placeholder="e.g. Sara Malik"
                      value={assistantForm.name}
                      onChange={e => { setAssistantForm({ ...assistantForm, name: e.target.value }); setAssistantErrors({}) }}
                      className={`${inputCls} ${assistantErrors.name ? errorCls : ""}`}
                    />
                    <ErrMsg msg={assistantErrors.name} />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Email</label>
                    <input type="email" placeholder="e.g. sara@school.com"
                      value={assistantForm.email}
                      onChange={e => { setAssistantForm({ ...assistantForm, email: e.target.value }); setAssistantErrors({}) }}
                      className={`${inputCls} ${assistantErrors.email ? errorCls : ""}`}
                    />
                    <ErrMsg msg={assistantErrors.email} />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Password</label>
                  <div className="relative">
                    <input type={showAssistantPass ? "text" : "password"}
                      placeholder="Min 6 characters"
                      value={assistantForm.password}
                      onChange={e => { setAssistantForm({ ...assistantForm, password: e.target.value }); setAssistantErrors({}) }}
                      className={`${inputCls} pr-10 ${assistantErrors.password ? errorCls : ""}`}
                    />
                    <button type="button" onClick={() => setShowAssistantPass(p => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                      {showAssistantPass ? <FaEyeSlash size={14}/> : <FaEye size={14}/>}
                    </button>
                  </div>
                  <ErrMsg msg={assistantErrors.password} />
                </div>
                <div className="flex justify-end">
                  <Button text="+ Create Assistant" variant="primary" size="sm" type="submit" />
                </div>
              </form>
            </div>

            {/* Assistants list */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-700">All Assistants</h3>
                <span className="text-xs text-gray-400">{assistants.length} total</span>
              </div>

              {assistants.length === 0 ? (
                <div className="flex flex-col items-center py-10 text-gray-400 gap-2">
                  <FaUserShield size={28} className="opacity-30" />
                  <p className="text-sm">No assistants yet</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {assistants.map(a => (
                    <div key={a._id} className="flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition">
                      <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                        {a.name?.charAt(0)?.toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm">{a.name}</p>
                        <p className="text-xs text-gray-400">{a.email}</p>
                      </div>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full
                        ${a.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                        {a.status === "active" ? "Active" : "Disabled"}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => handleToggle(a._id)}
                          className={`w-8 h-8 flex items-center justify-center rounded-lg transition
                            ${a.status === "active"
                              ? "bg-yellow-50 hover:bg-yellow-100 text-yellow-600"
                              : "bg-green-50 hover:bg-green-100 text-green-600"}`}>
                          {a.status === "active" ? <FaToggleOff size={14}/> : <FaToggleOn size={14}/>}
                        </button>
                        <button onClick={() => { setDeleteId(a._id); setDeleteOpen(true) }}
                          className="w-8 h-8 flex items-center justify-center rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition">
                          <FaTrash size={12}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <DeleteModal
        isOpen={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDeleteId(null) }}
        onConfirm={handleDeleteConfirm}
        message="Delete this assistant? They will lose access immediately."
      />
    </div>
  )
}

export default Profile
