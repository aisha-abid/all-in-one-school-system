import React, { useState } from 'react'
import Button from './Button';
import { useDispatch } from 'react-redux';
import { addChapter, fetchSyllabus } from '../features/syllabusThunk';


const AddChapterModal = ({ subject, syllabusId, onClose }) => {
    const [chapterName,setChapterName]=useState("");
    const [error, setError] = useState("");
    const dispatch=useDispatch();

    const handleSave=async()=>{
      if(!chapterName.trim()) {
        setError("Chapter name is required");
        return;
      }

      const subjectId = subject?.subjectId?._id || subject?.subjectId;
      if (!syllabusId || !subjectId) {
        setError("Invalid subject data");
        return;
      }

      try {
        await dispatch(
          addChapter({
            syllabusId,
            subjectId,
            title: chapterName
          })
        ).unwrap();
        dispatch(fetchSyllabus());
        onClose();
      } catch (err) {
        setError(typeof err === "string" ? err : err?.message || "Failed to add chapter");
      }
    }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
     <div className="bg-white rounded-xl p-6 w-96">
        <h2 className="text-lg font-semibold mb-4">Add Chapter</h2>

        <input
          type="text"
          placeholder="Chapter name"
          value={chapterName}
          onChange={(e) => {
            setChapterName(e.target.value)
            setError("")
          }}
          className="w-full border rounded p-2 mb-4"
        />
        {error && <p className="text-sm text-red-600 mb-3">{error}</p>}

        <div className="flex justify-end gap-2">
             <Button text="Cancel" variant="secondary" onClick={onClose} />
          <Button text="Save" onClick={handleSave} />

        </div>
        </div>        
    </div>
  )
}
export default AddChapterModal
