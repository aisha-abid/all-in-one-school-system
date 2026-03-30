const TeacherBasicInfo=({teacher})=>{
if(!teacher) return null;
return (
    <div className="bg-white rounded-xl shadow-md p-5 flex gap-5 items-center">
        {/* Image */}

        <div>
            {teacher.image ? (
                <img 
                src={teacher.image}
                alt="Teacher"
                className="w-24 h-24 roundedfull object-cover"
                 />
            ):(
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
            No Image
          </div>
            )}
        </div>
        {/* Info */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-y-2 gap-x-6">
        <Info label="Name" value={teacher.teacherName} />
        <Info label="Gender" value={teacher.gender} />
        <Info label="Mobile" value={teacher.mobileNumber} />
        <Info label="Email" value={teacher.email} />
        <Info label="Department" value={teacher.department} />
        <Info label="Designation" value={teacher.designation} />
        <Info label="Employment Type" value={teacher.employmentType} />
        <Info label="Joining Date" value={teacher.joiningDate?.split("T")[0]} />
      </div>
     </div> 
)
};
const Info=({label,value})=>(
    <p className="text-sm text-gray-700">
    <span className="font-semibold">{label}:</span>{" "}
    {value || "—"}
  </p>
)
export default TeacherBasicInfo;