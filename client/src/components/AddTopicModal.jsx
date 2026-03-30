import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import Button from './Button';
import { addTopic, fetchSyllabus } from '../features/syllabusThunk';

const AddTopicModal = ({ subject, syllabusId, onClose }) => {
    const dispatch=useDispatch();
    const [selectedChapterId,setSelectedChapterId]=useState("");
    const [topicName,setTopicName]=useState("");

    const handleSave = async () => {
        if(!selectedChapterId || !topicName.trim()) return;

        const subjectId = subject?.subjectId?._id || subject?.subjectId;
        if (!syllabusId || !subjectId) return;

        await dispatch(
            addTopic({
                syllabusId,
                subjectId,
                chapterId: selectedChapterId,
                topicName: topicName.trim()
            })
        );
        dispatch(fetchSyllabus());
        onClose();
    }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
        <div className="bg-white rounded-xl p-6 w-96">
           <h2 className="text-lg font-semibold mb-4">Add Topic</h2>
            {/* Chapter Dropdown */}
            <select 
            className="w-full border rounded p-2 mb-3"
            value={selectedChapterId}
            onChange={(e)=>setSelectedChapterId(e.target.value)}>
                <option value="">Select Chapter</option>
                {subject.chapters.map((ch)=>(
                    <option key={ch._id || ch.id} value={ch._id || ch.id}>
                    {ch.title}
                    </option>
                ))}
            </select>

            <input type="text"
            placeholder='Topic Name'
            value={topicName}
            onChange={(e)=>setTopicName(e.target.value)}
            className='w-full border rounded p-2 mb-4'/>

            <div className="flex justify-end gap-2">
          <Button text="Cancel" variant="secondary" onClick={onClose} />
          <Button text="Save" onClick={handleSave} />
        </div>
        </div>

    </div>
  )
}

export default AddTopicModal
