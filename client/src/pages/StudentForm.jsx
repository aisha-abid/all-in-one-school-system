// import React, {useEffect, useState } from 'react'
// import HeadingNav from '../components/HeadingNav';
// import Button from '../components/Button';
// import { FaArrowLeft} from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';
// import { clearEditingStudent} from '../features/students/StudentSlice';
// import { addStudent, fetchStudents, updateStudent } from '../features/studentThunk';
// import { useDispatch, useSelector } from 'react-redux';
// import ClassSelect from '../components/ClassSelect';

// const StudentForm = () => {
//    const dispatch=useDispatch(); 
//    const navigate=useNavigate();

//    const [studentName,setStudentName]=useState("");
//    const [gender,setGender]=useState("");
//    const [admissionDate,setAdmissionDate]=useState("");
//    const [selectedClass,setSelectedClass]=useState(null);
//    const [parentName,setParentName]=useState("");
//    const [contact,setContactNumber]=useState("");
//    const [email,setEmail]=useState("");
//    const [image,setImage]=useState("");
//    const [address,setAddress]=useState("");

//    const editingStudent=useSelector(
//     (state)=>state.students.editingStudent);

//   //   const classes = useSelector(
//   //   (state) => state.academics.classes
//   // ); // ✅ admin-created classes
    
//    useEffect(()=>{
//     if(editingStudent){
//       setStudentName(editingStudent.studentName);
//       setGender(editingStudent.gender);
//       setAdmissionDate(editingStudent.admissionDate ? editingStudent.admissionDate.split("T")[0] : "");
//       setSelectedClass(editingStudent.studentClass?._id ||editingStudent.studentClass);
//       setParentName(editingStudent.parentName);
//       setContactNumber(editingStudent.contact);
//       setEmail(editingStudent.email || "");
//       setImage(editingStudent.image || "");
//       setAddress(editingStudent.address ||  ""); 
//     }
//    },[editingStudent]);


//    const handleSubmit= async (e)=>{
//     e.preventDefault();
//     const payload={
//       studentName,
//       gender,
//       admissionDate,
//       studentClass: selectedClass?._id || selectedClass, 
//       parentName,
//       contact,
//       email,
//       image,
//       address,
//     }
//     if(editingStudent){
//       dispatch(updateStudent({
//         id:editingStudent._id,
//         payload,
//       }));
//       dispatch(clearEditingStudent());
//     }else{
//     dispatch(addStudent(payload)).then(()=>{
//       dispatch(fetchStudents());
//     });
//     }
//     navigate("/admin/student");
//   }
//   return (
//     <>
//     <div className='flex flex-col justify-start gap-1'>
//     <HeadingNav text={editingStudent?"Edit Student":"Add new Student"}/>
//     <button onClick={()=>navigate("/admin/student")} className="flex items-center gap-1 p-2 rounded-lg bg-accent w-fit font-semibold mb-4 text-light hover:bg-accent/80 transition-all duration-100">
//        <FaArrowLeft /> Go Back
//       </button>
// <form 
//         onSubmit={handleSubmit}
//         className='bg-white rounded-xl shadow-lg p-6 w-full max-w-2xl mx-auto mt-6'>
            
//             <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
//                 <input type="text"
//                 name="name"
//                 placeholder='Full Name'
//                 value={studentName}
//                 onChange={(e)=>setStudentName(e.target.value)}
//                 className='border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none'
//                 required/>
            
//             <select
//             name='gender'
//             value={gender}
//             onChange={(e)=>setGender(e.target.value)}
//             className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           required>
//                 <option value="">Select Gender</option>
//                 <option value="male">Male</option>
//                 <option value="female">Female</option>
//             </select>

//             <input
//           type="date"
//           name="admissionDate"
//           value={admissionDate}
//           onChange={(e)=>setAdmissionDate(e.target.value)}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           required
//         />

        
//          <ClassSelect selectedClass={selectedClass} onClassChange={setSelectedClass}/>

//         <input
//           type="text"
//           name="parentName"
//           placeholder="Parent/Guardian Name"
//           value={parentName}
//           onChange={(e)=>setParentName(e.target.value)}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           required
//         />

//         <input
//           type="text"
//           name="contact"
//           placeholder="Contact Number"
//           value={contact}
//           onChange={(e)=>setContactNumber(e.target.value)}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//           required
//         />

//         <input
//           type="email"
//           name="email"
//           placeholder="Email (optional)"
//           value={email}
//           onChange={(e)=>setEmail(e.target.value)}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
//         />

//         <input
//           type="file"
//           name="image"
//           onChange={(e)=>{
//             const file=e.target.files[0];
//             const reader=new FileReader();
//             reader.onloadend=()=>setImage(reader.result);
//             if(file) reader.readAsDataURL(file);
//           }}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none md:col-span-2"
//         />

//        <textarea
//           name="address"
//           placeholder="Address"
//           value={address}
//           onChange={(e)=>setAddress(e.target.value)}
//           className="border p-2 rounded-md focus:ring-2 focus:ring-blue-400 outline-none md:col-span-2"
//           rows="2"
//         /> 
// </div>

// <div className="flex justify-end gap-3 mt-5">
//         <Button type="submit"
//       text={editingStudent?"Update":"Submit"}/>
//       </div>

        
//         </form>
//         </div>
//         </>
//   )
// }

// export default StudentForm
import React, { useEffect, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Button from '../components/Button'
import ClassSelect from '../components/ClassSelect'
import { FaArrowLeft } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { clearEditingStudent } from '../features/students/StudentSlice'
import { addStudent, fetchStudents, updateStudent } from '../features/studentThunk'
import { fetchClasses } from '../features/classThunks'
import { fetchClassFee } from '../features/paymentThunk'

// ── Reusable field wrapper ────────────────────────────────────────────
const Field = ({ label, error, children, className = "" }) => (
  <div className={`flex flex-col gap-1 ${className}`}>
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</label>
    {children}
    {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
  </div>
)

const inputCls = "border border-gray-200 px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
const errorCls = "border-red-400 focus:ring-red-300"

const StudentForm = () => {
  const dispatch        = useDispatch()
  const navigate        = useNavigate()
  const editingStudent  = useSelector(state => state.students.editingStudent)
  const loading         = useSelector(state => state.students.loading)
  const user            = useSelector(state => state.auth.user)
  const classes         = useSelector(state => state.classes.classes || [])
  const classFee        = useSelector(state => state.classFee.current)
  const basePath        = user?.role === "assistant" ? "/assistant" : "/admin"
  const currentYear     = new Date().getFullYear()

  const [form, setForm] = useState({
    studentName:   "",
    gender:        "",
    admissionDate: "",
    selectedClass: "",
    discount:      "",
    parentName:    "",
    contact:       "",
    email:         "",
    address:       "",
  })

  const [errors,    setErrors]    = useState({})
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    dispatch(fetchClasses())
  }, [dispatch])

  // ── Pre-fill on edit ─────────────────────────────────────────────────
  useEffect(() => {
    if (editingStudent) {
      setForm({
        studentName:   editingStudent.studentName   || "",
        gender:        editingStudent.gender        || "",
        admissionDate: editingStudent.admissionDate
          ? editingStudent.admissionDate.split("T")[0] : "",
        selectedClass: editingStudent.studentClass?._id || editingStudent.studentClass || "",
        discount:      editingStudent.feeProfile?.discount != null
          ? String(editingStudent.feeProfile.discount)
          : "",
        parentName:    editingStudent.parentName    || "",
        contact:       editingStudent.contact       || "",
        email:         editingStudent.email         || "",
        address:       editingStudent.address       || "",
      })
    }
  }, [editingStudent])

  const set = (key, val) => {
    setForm(f => ({ ...f, [key]: val }))
    if (submitted) validate({ ...form, [key]: val })
  }

  const selectedClassId = form.selectedClass?._id || form.selectedClass || ""
  const selectedClassName =
    classes.find(cls => String(cls._id) === String(selectedClassId))?.name || ""
  const feeYear = form.admissionDate
    ? new Date(form.admissionDate).getFullYear()
    : currentYear

  useEffect(() => {
    if (selectedClassName) {
      dispatch(fetchClassFee(selectedClassName))
    }
  }, [dispatch, selectedClassName])

  const isMatchingSelectedClassFee =
    classFee?.classId === selectedClassName || classFee?.classId === selectedClassId
  const hasClassFeeForYear = isMatchingSelectedClassFee && classFee?.fees?.[feeYear] != null
  const classFeeAmount = Number(isMatchingSelectedClassFee ? (classFee?.fees?.[feeYear] ?? 0) : 0)
  const discountAmount = Number(form.discount || 0)
  const finalFeeAmount = Math.max(0, classFeeAmount - discountAmount)

  // ── Validation ───────────────────────────────────────────────────────
  const validate = (data = form) => {
    const e = {}
    if (!data.studentName?.trim())   e.studentName   = "Student name is required"
    else if (data.studentName.length < 3) e.studentName = "Name must be at least 3 characters"

    if (!data.gender)                e.gender        = "Please select a gender"
    if (!data.selectedClass)         e.selectedClass = "Please select a class"
    if (!data.admissionDate)         e.admissionDate = "Admission date is required"
    if (!data.parentName?.trim())    e.parentName    = "Parent name is required"

    if (!data.contact?.trim())       e.contact       = "Contact number is required"
    else if (!/^[\d\s+()-]{7,15}$/.test(data.contact))
                                     e.contact       = "Enter a valid contact number"

    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
                                     e.email         = "Enter a valid email address"

    const parsedDiscount = Number(data.discount || 0)
    if (!Number.isFinite(parsedDiscount) || parsedDiscount < 0)
                                     e.discount      = "Discount must be 0 or more"
    else if (parsedDiscount > classFeeAmount)
                                     e.discount      = "Discount cannot be greater than class fee"

    setErrors(e)
    return Object.keys(e).length === 0
  }

  // ── Submit ───────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(true)
    if (!validate()) return

    const payload = {
      studentName:   form.studentName.trim(),
      gender:        form.gender,
      admissionDate: form.admissionDate,
      studentClass:  form.selectedClass?._id || form.selectedClass,
      feeProfile: {
        feeYear,
        classFee: classFeeAmount,
        discount: discountAmount,
        finalFee: finalFeeAmount,
      },
      parentName:    form.parentName.trim(),
      contact:       form.contact.trim(),
      email:         form.email.trim(),
      address:       form.address.trim(),
    }

    try {
      if (editingStudent) {
        await dispatch(updateStudent({ id: editingStudent._id, payload })).unwrap()
        dispatch(clearEditingStudent())
        toast.success("Student updated successfully")
      } else {
        await dispatch(addStudent(payload)).unwrap()
        dispatch(fetchStudents())
        toast.success("Student added successfully")
      }

      navigate(`${basePath}/student`)
    } catch (error) {
      toast.error(error || "Failed to save student")
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <HeadingNav text={editingStudent ? "Edit Student" : "Add New Student"} />

      <div className="px-4">
        <button
          onClick={() => navigate(`${basePath}/student`)}
          className="flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg bg-accent text-white font-medium hover:bg-amber-600 transition w-fit"
        >
          <FaArrowLeft size={12} /> Go Back
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 w-full max-w-2xl mx-auto"
      >
        <h3 className="text-base font-bold text-gray-700 mb-5">
          {editingStudent ? "Update student information" : "Fill in student details"}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          {/* Student Name */}
          <Field label="Full Name" error={errors.studentName}>
            <input
              type="text"
              placeholder="e.g. Ali Hassan"
              value={form.studentName}
              onChange={e => set("studentName", e.target.value)}
              className={`${inputCls} ${errors.studentName ? errorCls : ""}`}
            />
          </Field>

          {/* Gender */}
          <Field label="Gender" error={errors.gender}>
            <select
              value={form.gender}
              onChange={e => set("gender", e.target.value)}
              className={`${inputCls} ${errors.gender ? errorCls : ""}`}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </Field>

          {/* Admission Date */}
          <Field label="Admission Date" error={errors.admissionDate}>
            <input
              type="date"
              value={form.admissionDate}
              onChange={e => set("admissionDate", e.target.value)}
              className={`${inputCls} ${errors.admissionDate ? errorCls : ""}`}
            />
          </Field>

          {/* Class */}
          <Field label="Class" error={errors.selectedClass}>
            <div className={errors.selectedClass ? "ring-2 ring-red-400 rounded-lg" : ""}>
              <ClassSelect
                selectedClass={form.selectedClass}
                onClassChange={v => set("selectedClass", v)}
              />
            </div>
          </Field>

          <Field label="Class Fee">
            <input
              type="text"
              value={selectedClassId && hasClassFeeForYear ? `Rs ${classFeeAmount}` : ""}
              readOnly
              placeholder={selectedClassId ? "Fee not set for selected year" : "Select class first"}
              className={`${inputCls} bg-gray-50 text-gray-600`}
            />
          </Field>

          <Field label="Discount" error={errors.discount}>
            <input
              type="number"
              min="0"
              placeholder="Enter discount amount"
              value={form.discount}
              disabled={!hasClassFeeForYear}
              onChange={e => set("discount", e.target.value)}
              className={`${inputCls} ${errors.discount ? errorCls : ""}`}
            />
          </Field>

          <Field label="Final Fee">
            <input
              type="text"
              value={selectedClassId && hasClassFeeForYear ? `Rs ${finalFeeAmount}` : ""}
              readOnly
              placeholder="Final fee will appear here"
              className={`${inputCls} bg-emerald-50 text-emerald-700 font-medium`}
            />
          </Field>

          <Field label="Fee Year">
            <input
              type="text"
              value={selectedClassId ? String(feeYear) : ""}
              readOnly
              placeholder="Admission year"
              className={`${inputCls} bg-gray-50 text-gray-600`}
            />
          </Field>

          {selectedClassId && (
            <div className="md:col-span-2 rounded-xl border border-emerald-100 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-900">
              {hasClassFeeForYear
                ? (selectedClassName
                    ? `${selectedClassName} fee is showing for ${feeYear}. This discount and final fee will be saved with the student admission.`
                    : `Selected class fee is showing for ${feeYear}. This discount and final fee will be saved with the student admission.`)
                : `No class fee is set for ${selectedClassName || "the selected class"} in ${feeYear} yet.`}
            </div>
          )}

          {/* Parent Name */}
          <Field label="Parent / Guardian Name" error={errors.parentName}>
            <input
              type="text"
              placeholder="e.g. Muhammad Hassan"
              value={form.parentName}
              onChange={e => set("parentName", e.target.value)}
              className={`${inputCls} ${errors.parentName ? errorCls : ""}`}
            />
          </Field>

          {/* Contact */}
          <Field label="Contact Number" error={errors.contact}>
            <input
              type="text"
              placeholder="e.g. 03001234567"
              value={form.contact}
              onChange={e => set("contact", e.target.value)}
              className={`${inputCls} ${errors.contact ? errorCls : ""}`}
            />
          </Field>

          {/* Email */}
          <Field label="Email (optional)" error={errors.email}>
            <input
              type="email"
              placeholder="e.g. ali@gmail.com"
              value={form.email}
              onChange={e => set("email", e.target.value)}
              className={`${inputCls} ${errors.email ? errorCls : ""}`}
            />
          </Field>

          {/* Address */}
          <Field label="Address (optional)" className="md:col-span-2">
            <textarea
              placeholder="Street, City, Province"
              value={form.address}
              onChange={e => set("address", e.target.value)}
              rows={2}
              className={`${inputCls} md:col-span-2 resize-none`}
            />
          </Field>

        </div>

        {/* Submit */}
        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100">
          <Button
            text="Cancel"
            variant="secondary"
            size="sm"
            onClick={() => {
              dispatch(clearEditingStudent())
              navigate(`${basePath}/student`)
            }}
          />
          <Button
            text={loading ? "Saving..." : editingStudent ? "Update Student" : "Add Student"}
            variant="primary"
            size="sm"
            type="submit"
            disabled={loading}
          />
        </div>
      </form>
    </div>
  )
}

export default StudentForm
