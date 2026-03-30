import React, { useState } from 'react'
import { useDispatch } from 'react-redux'
import Button from './Button';
import { deleteChapter, deleteTopic } from '../features/syllabusThunk';

const DeleteContentModal = ({ subject, syllabusId, onClose }) => {
    const [mode, setMode]=useState("chapter");
    const [selectedChapterId,setSelectedChapterId]=useState("");
    const [selectedTopicId, setSelectedTopicId]=useState("");
    const subjectId = subject?.subjectId?._id || subject?.subjectId || "";
    const selectedChapter =subject?.chapters?.find(
        ch => (ch._id || ch.id) === selectedChapterId
    );
    const dispatch=useDispatch();
    const handleDelete = async () => {
        if (!subjectId || !syllabusId) return;
        if(mode === "chapter" && selectedChapterId){
            await dispatch(deleteChapter({
                syllabusId,
                subjectId,
                chapterId:selectedChapterId,
            }))
        }
        if(mode === "topic" && selectedChapterId && selectedTopicId){
            await dispatch(deleteTopic({
                syllabusId,
                subjectId,
                chapterId:selectedChapterId,
                topicId:selectedTopicId
            }))
        }
        onClose();
    }
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white w-[380px] rounded-2xl shadow-xl p-6 space-y-4">
          {/* Header */}
          <h2 className='text-lg font-semibold text-gray-800'>Delete {mode === "chapter" ? "Chapter" : "Topic"}</h2>

          {/* Mode Select */}
          <select
          className="w-full border rounded-lg p-2"
          value={mode}
          onChange={(e)=>{
            setMode(e.target.value);
            setSelectedChapterId("");
            setSelectedTopicId("")

          }}>
             <option value="chapter">Delete Chapter</option>
        <option value="topic">Delete Topic</option>

          </select>
          {/* Chapter Dropdown */}
          <select
           className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
           value={selectedChapterId}
           onChange={(e)=>{
            setSelectedChapterId(e.target.value);
            setSelectedTopicId("");
           }}>
            <option
            value="">Select Chapter</option>
            {(subject?.chapters || []).map((ch)=>(
                <option key={ch._id || ch.id} value={ch._id || ch.id}>{ch.chapterName || ch.title}</option>
            ))}

          </select>

          {/* Topic Dropdown */}
          {mode ==="topic" && selectedChapter && (
            <select
            className="w-full border rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-red-400"
            value={selectedTopicId}
            onChange={(e)=>setSelectedTopicId(e.target.value)}>
                <option>Select Topic</option>
                {selectedChapter.topics.map((tp)=>(
                    <option key={tp._id || tp.id} value={tp._id || tp.id}>{tp.name}</option>
                ))}

            </select>
          )}

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
            onClick={onClose}
            variant='secondary'
            text="Cancel"/>
           <Button
           onClick={handleDelete}
           text="Delete"/>
          </div>
        </div>
        
        </div>
  )
}

export default DeleteContentModal
