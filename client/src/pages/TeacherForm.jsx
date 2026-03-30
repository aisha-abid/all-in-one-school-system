// import {useEffect, useState } from 'react'
// import HeadingNav from '../components/HeadingNav'
// import { FaArrowLeft } from 'react-icons/fa'
// import Button from '../components/Button';
// import { useNavigate } from 'react-router-dom';
// import {useDispatch, useSelector} from "react-redux";
// import { addTeacher, updateTeacher } from '../features/teacherThunk';
// import { clearEditingTeacher } from '../features/teachers/TeacherSlice';
// const TeacherForm = () => {

//   const dispatch=useDispatch();
//     const navigate=useNavigate();
//     const [teacherName, setTeacherName] = useState("");
//     const [gender, setGender] = useState("");
//     const [cnic, setCnic] = useState("");
//     const [image, setImage] = useState("");
//     const [mobileNumber, setMobileNumber] = useState("");
//     const [emergencyName, setEmergencyName] = useState("");
//     const [emergencyNumber, setEmergencyNumber] = useState("");
//     const [qualification, setQualification] = useState("")
  
//     const [previousSchool, setPreviousSchool] = useState("");
//     const [specialization, setSpecialization] = useState("");
//     const [experience, setExperience] = useState("");
//     const [joiningDate, setJoiningDate] = useState("");
//     const [certifications,setCertifications]=useState("");
//     const [email,setEmail]=useState("");
//     const [department,setDepartment]=useState("");
//     const [designation,setDesignation]=useState("");
//     const [employmentType,setEmploymentType]=useState("");
//     const [address,setAddress]=useState("");

//     const editingTeacher=useSelector((state)=>state.teachers.editingTeacher);
//     useEffect(()=>{
//       if(editingTeacher){
//         setTeacherName(editingTeacher.teacherName || "");
//         setGender(editingTeacher.gender || "");
//         setCnic(editingTeacher.cnic || "");
//         setImage(editingTeacher.image || "");
//         setMobileNumber(editingTeacher.mobileNumber || "");
//         setEmergencyName(editingTeacher.emergencyName || "");
//         setEmergencyNumber(editingTeacher.emergencyNumber || "");
//         setQualification(editingTeacher.qualification || "");
//         setPreviousSchool(editingTeacher.previousSchool || "");
//         setSpecialization(editingTeacher.specialization || "");
//         setExperience(editingTeacher.experience || "");
//         setJoiningDate(editingTeacher.joiningDate ? editingTeacher.joiningDate.split("T")[0] : "");
//         setCertifications(editingTeacher.certifications || "");
//         setEmail(editingTeacher.email || "");
//         setDepartment(editingTeacher.department || "");
//         setDesignation(editingTeacher.designation || "");
//         setEmploymentType(editingTeacher.employmentType || "");
//         setAddress(editingTeacher.address || "");
        
//       }
//     },[editingTeacher])


    
//     const handleSubmit=(e)=>{
//     e.preventDefault();

//     const teacherData={
//     teacherName,
//     gender,
//     cnic,
//     image,
//     mobileNumber,
//     emergencyName,
//     emergencyNumber,
//     qualification,
//     previousSchool,
//     specialization,
//     experience,
//     joiningDate,
//     certifications,
//     email,
//     department,
//     designation,
//     employmentType,
//     address
//     };
//     if(editingTeacher){
//       dispatch(updateTeacher({
//         id:editingTeacher._id,
//         payload:teacherData,
//       }));
//       dispatch(clearEditingTeacher());
//     }else{
//        dispatch(addTeacher(teacherData));
//     }
   
//     navigate("/admin/teacher")
    
//     }
//   return (
//     <>
//     <div className='flex flex-col justify-start gap-1'>
//     <HeadingNav text={editingTeacher?"Edit Teacher":"Add New Teacher"}/>
//     <button onClick={()=>navigate("/admin/teacher")} className="flex items-center gap-1 p-2 rounded-lg bg-accent w-fit font-semibold mb-4 text-light hover:bg-accent/80 transition-all duration-100">

//            <FaArrowLeft /> Go Back
//           </button>
//          <form
//         onSubmit={handleSubmit}
//         className="bg-white rounded-xl shadow-lg p-6 w-full max-w-3xl mx-auto mt-6"
//       >
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//           <input
//             type="text"
//             name="fullName"
//             placeholder="Full Name"
//             value={teacherName}
//             onChange={(e)=> setTeacherName(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//             required
//           />

//           <select
//             name="gender"
//             value={gender}
//             onChange={(e)=>setGender(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//             required
//           >
//             <option value="">Select Gender</option>
//             <option value="male">Male</option>
//             <option value="female">Female</option>
//           </select>

//           <input
//             type="text"
//             name="cnic"
//             placeholder="CNIC / ID Card Number"
//             value={cnic}
//             onChange={(e)=>setCnic(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//             required
//           />

//           <input
//             type="file"
//             name="image"
//             onChange={(e)=>{
//               const file=e.target.files[0];
//               const reader=new FileReader();
//               reader.onloadend=()=>setImage(reader.result);
//               if(file) reader.readAsDataURL(file);
//             }}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="mobileNumber"
//             placeholder="Mobile Number"
//             value={mobileNumber}
//             onChange={(e)=>setMobileNumber(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//             required
//           />

//           <input
//             type="text"
//             name="emergencyName"
//             placeholder="Emergency Contact Name"
//             value={emergencyName}
//             onChange={(e)=>setEmergencyName(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="emergencyNumber"
//             placeholder="Emergency Contact Number"
//             value={emergencyNumber}
//             onChange={(e)=>setEmergencyNumber(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="qualification"
//             placeholder="Highest Qualification (BS, MS, M.Ed...)"
//             value={qualification}
//             onChange={(e)=>setQualification(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="specialization"
//             placeholder="Specialization (Maths, English...)"
//             value={specialization}
//             onChange={(e)=>setSpecialization(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="previousSchool"
//             placeholder="Previous School / Institute"
//             value={previousSchool}
//             onChange={(e)=>setPreviousSchool(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="number"
//             name="experience"
//             placeholder="Teaching Experience (in years)"
//             value={experience}
//             onChange={(e)=>setExperience(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="date"
//             name="joiningDate"
//             value={joiningDate}
//             onChange={(e)=>setJoiningDate(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="certifications"
//             placeholder="Certifications / Training"
//             value={certifications}
//             onChange={(e)=>setCertifications(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="email"
//             name="email"
//             placeholder="Email Address"
//             value={email}
//             onChange={(e)=>setEmail(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <input
//             type="text"
//             name="department"
//             placeholder="Department (Primary / Secondary...)"
//             value={department}
//             onChange={(e)=>setDepartment(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />
//           <input
//             type="text"
//             name="designation"
//             placeholder="Designation (Teacher, Coordinator...)"
//             value={designation}
//             onChange={(e)=>setDesignation(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           />

//           <select
//             name="employmentType"
//             value={employmentType}
//             onChange={(e)=>setEmploymentType(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none md:col-span-2"
//           >
//             <option value="">Select Employment Type</option>
//             <option value="Full-time">Full-time</option>
//             <option value="Part-time">Part-time</option>
//             <option value="Contract">Contract</option>
//           </select>

//           <textarea
//             name="address"
//             placeholder="Home Address"
//             value={address}
//             onChange={(e)=>setAddress(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none md:col-span-2"
//             rows="2"
//           />
//         </div>

//         <div className="flex justify-end gap-3 mt-5">
//           <Button type="submit" text={editingTeacher?"Update":"Submit"}/>
//         </div>
//       </form>
    
//     </div>
//     </>
//   )
// }

// export default TeacherForm
import { useEffect, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Button from '../components/Button'
import { FaArrowLeft } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { addTeacher, updateTeacher } from '../features/teacherThunk'
import { clearEditingTeacher } from '../features/teachers/TeacherSlice'

// ── Reusable field wrapper ─────────────────────────────────────────────────
const Field = ({ label, error, children, span2 = false }) => (
  <div className={`flex flex-col gap-1 ${span2 ? "md:col-span-2" : ""}`}>
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs">{error}</p>}
  </div>
)

const inputCls  = "border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
const errorCls  = "border-red-400 focus:ring-red-300"
const sectionCls = "md:col-span-2 pt-2 pb-1 border-b border-gray-100"

const TeacherForm = () => {
  const dispatch       = useDispatch()
  const navigate       = useNavigate()
  const user           = useSelector(state => state.auth.user)
  const editingTeacher = useSelector(state => state.teachers.editingTeacher)
  const loading        = useSelector(state => state.teachers.loading)
  const basePath       = user?.role === "assistant" ? "/assistant" : "/admin"

  const [form, setForm] = useState({
    teacherName:     "",
    gender:          "",
    cnic:            "",
    mobileNumber:    "",
    emergencyName:   "",
    emergencyNumber: "",
    email:           "",
    qualification:   "",
    specialization:  "",
    previousSchool:  "",
    experience:      "",
    joiningDate:     "",
    certifications:  "",
    department:      "",
    designation:     "",
    employmentType:  "",
    address:         "",
  })

  const [errors,    setErrors]    = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState("")

  // ── Pre-fill on edit ──────────────────────────────────────────────────
  useEffect(() => {
    if (editingTeacher) {
      setForm({
        teacherName:     editingTeacher.teacherName     || "",
        gender:          editingTeacher.gender          || "",
        cnic:            editingTeacher.cnic            || "",
        mobileNumber:    editingTeacher.mobileNumber    || "",
        emergencyName:   editingTeacher.emergencyName   || "",
        emergencyNumber: editingTeacher.emergencyNumber || "",
        email:           editingTeacher.email           || "",
        qualification:   editingTeacher.qualification   || "",
        specialization:  editingTeacher.specialization  || "",
        previousSchool:  editingTeacher.previousSchool  || "",
        experience:      editingTeacher.experience      || "",
        joiningDate:     editingTeacher.joiningDate
          ? editingTeacher.joiningDate.split("T")[0] : "",
        certifications:  editingTeacher.certifications  || "",
        department:      editingTeacher.department      || "",
        designation:     editingTeacher.designation     || "",
        employmentType:  editingTeacher.employmentType  || "",
        address:         editingTeacher.address         || "",
      })
    }
  }, [editingTeacher])

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    setSubmitError("")
    if (submitted) validate({ ...form, [key]: val })
  }

  // ── Validation ────────────────────────────────────────────────────────
  const validate = (data = form) => {
    const e = {}
    if (!data.teacherName?.trim())    e.teacherName    = "Teacher name is required"
    else if (data.teacherName.length < 3) e.teacherName = "Name must be at least 3 characters"

    if (!data.gender)                 e.gender         = "Please select a gender"

    if (!data.cnic?.trim())           e.cnic           = "CNIC is required"
    else if (!/^\d{5}-\d{7}-\d{1}$/.test(data.cnic) && data.cnic.length < 10)
                                      e.cnic           = "Enter valid CNIC (e.g. 35202-1234567-1)"

    if (!data.mobileNumber?.trim())   e.mobileNumber   = "Mobile number is required"
    else if (!/^[\d\s+()\\-]{7,15}$/.test(data.mobileNumber))
                                      e.mobileNumber   = "Enter a valid mobile number"

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
                                      e.email          = "Enter a valid email address"

    if (!data.joiningDate)            e.joiningDate    = "Joining date is required"
    if (!data.employmentType)         e.employmentType = "Please select employment type"

    setErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Submit ────────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    setSubmitError("")
    if (!validate()) return

    const payload = { ...form, teacherName: form.teacherName.trim() }

    try {
      if (editingTeacher) {
        await dispatch(updateTeacher({ id: editingTeacher._id, payload })).unwrap()
        dispatch(clearEditingTeacher())
      } else {
        await dispatch(addTeacher(payload)).unwrap()
      }
      navigate(`${basePath}/teacher`)
    } catch (error) {
      setSubmitError(
        typeof error === "string"
          ? error
          : error?.message || error?.message?.message || "Failed to save teacher"
      )
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text={editingTeacher ? "Edit Teacher" : "Add New Teacher"} />

      <div className="px-4">
        <button
          onClick={() => navigate(`${basePath}/teacher`)}
          className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg bg-accent text-white font-medium hover:bg-amber-600 transition w-fit"
        >
          <FaArrowLeft size={12} /> Go Back
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 w-full max-w-3xl mx-auto"
      >
        <h3 className="text-base font-bold text-gray-700 mb-5">
          {editingTeacher ? "Update teacher information" : "Fill in teacher details"}
        </h3>

        {submitError && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* ── Personal Info ── */}
          <div className={sectionCls}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Personal Information</p>
          </div>

          <Field label="Full Name" error={errors.teacherName}>
            <input type="text" placeholder="e.g. Ahmed Khan"
              value={form.teacherName} onChange={e => set("teacherName", e.target.value)}
              className={`${inputCls} ${errors.teacherName ? errorCls : ""}`} />
          </Field>

          <Field label="Gender" error={errors.gender}>
            <select value={form.gender} onChange={e => set("gender", e.target.value)}
              className={`${inputCls} ${errors.gender ? errorCls : ""}`}>
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>

          <Field label="CNIC" error={errors.cnic}>
            <input type="text" placeholder="35202-1234567-1"
              value={form.cnic} onChange={e => set("cnic", e.target.value)}
              className={`${inputCls} ${errors.cnic ? errorCls : ""}`} />
          </Field>

          <Field label="Email (optional)" error={errors.email}>
            <input type="email" placeholder="e.g. ahmed@gmail.com"
              value={form.email} onChange={e => set("email", e.target.value)}
              className={`${inputCls} ${errors.email ? errorCls : ""}`} />
          </Field>

          <Field label="Mobile Number" error={errors.mobileNumber}>
            <input type="text" placeholder="e.g. 03001234567"
              value={form.mobileNumber} onChange={e => set("mobileNumber", e.target.value)}
              className={`${inputCls} ${errors.mobileNumber ? errorCls : ""}`} />
          </Field>

          <Field label="Emergency Contact Name">
            <input type="text" placeholder="Contact person name"
              value={form.emergencyName} onChange={e => set("emergencyName", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Emergency Contact Number">
            <input type="text" placeholder="Emergency number"
              value={form.emergencyNumber} onChange={e => set("emergencyNumber", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Address (optional)" span2>
            <textarea placeholder="Home address" rows={2} value={form.address}
              onChange={e => set("address", e.target.value)}
              className={`${inputCls} resize-none`} />
          </Field>

          {/* ── Academic Info ── */}
          <div className={sectionCls}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Academic Information</p>
          </div>

          <Field label="Qualification">
            <input type="text" placeholder="e.g. BS, MS, M.Ed"
              value={form.qualification} onChange={e => set("qualification", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Specialization">
            <input type="text" placeholder="e.g. Mathematics, English"
              value={form.specialization} onChange={e => set("specialization", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Previous School">
            <input type="text" placeholder="Previous institution"
              value={form.previousSchool} onChange={e => set("previousSchool", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Experience (years)">
            <input type="number" placeholder="e.g. 5" min={0}
              value={form.experience} onChange={e => set("experience", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Certifications">
            <input type="text" placeholder="Any training or certifications"
              value={form.certifications} onChange={e => set("certifications", e.target.value)}
              className={inputCls} />
          </Field>

          {/* ── Job Info ── */}
          <div className={sectionCls}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Job Information</p>
          </div>

          <Field label="Department">
            <input type="text" placeholder="e.g. Primary, Secondary"
              value={form.department} onChange={e => set("department", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Designation">
            <input type="text" placeholder="e.g. Teacher, Coordinator"
              value={form.designation} onChange={e => set("designation", e.target.value)}
              className={inputCls} />
          </Field>

          <Field label="Joining Date" error={errors.joiningDate}>
            <input type="date" value={form.joiningDate}
              onChange={e => set("joiningDate", e.target.value)}
              className={`${inputCls} ${errors.joiningDate ? errorCls : ""}`} />
          </Field>

          <Field label="Employment Type" error={errors.employmentType}>
            <select value={form.employmentType} onChange={e => set("employmentType", e.target.value)}
              className={`${inputCls} ${errors.employmentType ? errorCls : ""}`}>
              <option value="">Select Type</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </Field>

        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Button text="Cancel" variant="secondary" size="sm"
            onClick={() => {
              dispatch(clearEditingTeacher())
              navigate(`${basePath}/teacher`)
            }}
          />
          <Button
            text={loading ? "Saving..." : editingTeacher ? "Update Teacher" : "Add Teacher"}
            variant="primary" size="sm" type="submit" disabled={loading}
          />
        </div>
      </form>
    </div>
  )
}

export default TeacherForm
