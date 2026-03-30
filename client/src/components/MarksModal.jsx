import React, { useMemo, useState } from 'react'
import { useDispatch } from 'react-redux'
import Button from './Button';
import { saveStudentMarks } from '../features/assessmentThunk';
import { fetchStudents } from '../features/studentThunk';

const getStudentMark = (studentMarks, assessmentId) => {
    if (!studentMarks) return undefined;

    if (studentMarks instanceof Map) {
        return studentMarks.get(String(assessmentId));
    }

    if (Array.isArray(studentMarks)) {
        const match = studentMarks.find(
            m => String(m.assessmentId) === String(assessmentId)
        );
        return match?.marks;
    }

    return studentMarks[String(assessmentId)];
};

const MarksModal = ({student,assessments,onClose}) => {
    const dispatch=useDispatch();

    const [marks, setMarks]=useState(()=>{
      const initialMarks={};
      assessments.forEach(a=>{
        const studentMark = getStudentMark(student.marks, a._id);
          if(studentMark !== undefined){
            initialMarks[a._id] = studentMark;
          }
      });
      return initialMarks;
    });

    const handleChange=(assessmentId,value)=>{
        setMarks(prev=>({
            ...prev,
            [assessmentId]:value === "" ? undefined :Number(value)
        }));
    };
    const {obtained,totalMarks,percentage}=useMemo(()=>{
        let obtained=0;
        let totalMarks=0;

        assessments.forEach(a=>{
            if(marks[a._id] !== undefined){
                obtained +=Number(marks[a._id]);
                totalMarks += Number(a.marks);             
            }
        });
        return {
            obtained,
            totalMarks,
            percentage:totalMarks
            ?((obtained/totalMarks)*100).toFixed(2):"0"
        };
    },[marks,assessments]);
    const handleSave = async () => {
        try {
            // ✅ Save each assessment mark separately
            for (const assessmentId of Object.keys(marks)) {
                if (marks[assessmentId] !== undefined && marks[assessmentId] !== "") {
                    await dispatch(saveStudentMarks({
                        studentId: student._id,
                        assessmentId: assessmentId,
                        marks: Number(marks[assessmentId])
                    })).unwrap();
                }
            }
             await dispatch(fetchStudents());
            
            console.log("Marks saved successfully!");
            onClose();
        } catch (error) {
            console.error("Error saving marks:", error);
            alert("Failed to save marks. Please try again.");
        }
    };
  return (
     <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">

        <h2 className="text-lg font-semibold">
          Marks – {student.studentName}
        </h2>

        {assessments.map(a=>(
            <div key={a._id} className='flex justify-between items-center'>
                <span>{a.subject}
                  <span className="text-xs text-gray-500 ml-1">
                    (/{a.marks})
                    </span>  
                </span>
                <input
                type='number'
                className="border rounded px-2 py-1 w-20"
                min={0}
                max={a.marks}
                value={marks[a._id]?? ""}
                onChange={e=> handleChange(a._id,e.target.value)}
                />
                </div>
        ))}

        <div className="border-t pt-3 text-sm">
           <p>Total Marks: <b>{totalMarks}</b></p>
            <p>Obtained: <b>{obtained}</b></p>
            <p>Percentage: <b>{percentage}</b></p>
        </div>

       <div className="flex justify-end gap-2">
         <Button text="Cancel" variant="secondary" onClick={onClose} />
          <Button text="Save" onClick={handleSave} />
        </div>


        </div>
        </div>
  )
}


export default MarksModal
