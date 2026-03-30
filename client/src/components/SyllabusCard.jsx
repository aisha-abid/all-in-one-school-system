import React, { useEffect, useRef, useState } from "react";
import Button from "./Button";
import { FiMoreVertical } from "react-icons/fi";

const SyllabusCard = ({ subjectName, term, chapters, onAddChapter, onAddTopic, onEditSubject, onDelete }) => {
    const [openMenu, setOpenMenu]=useState(false);
    const menuRef=useRef(null);

    useEffect(()=>{
        const handleClickOutside=(e)=>{
            if(menuRef.current && !menuRef.current.contains(e.target)){
                setOpenMenu(false);
            }
        };
        document.addEventListener("mousedown",handleClickOutside);
        return () => document.removeEventListener("mousedown",handleClickOutside);
    },[]);
  return (
    <div className="bg-white rounded-2xl shadow-md p-4 w-full max-w-md">

      
      {/* Card Header */}
      <div className="flex justify-between items-center mb-3">
        <div>
          <h3 className="text-lg font-semibold">{subjectName}</h3>
          <p className="text-sm text-gray-500">{term}</p>
        </div>

        {/* 3 Dots */}
        <div className="relative" ref={menuRef}>
            <button
            onClick={()=>setOpenMenu(!openMenu)}
            className="p-1 rounded hover:bg-gray-100">
             <FiMoreVertical size={20}/>
            </button>

            {/* DropDown */}
            {openMenu && (
                <div
                className="absolute right-0 mt-2 w-50 bg-white border rounded-lg shadow-lg z-10">
                    <button className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                    onClick={()=> {
                    setOpenMenu(false);
                    onAddChapter();
                    }}
                    >
                ➕ Add Chapter
              </button>
              <button className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={()=> {
                setOpenMenu(false);
                onAddTopic();
              }}>
                ➕ Add Topic
              </button>
              <button className="block w-full text-left px-4 py-2 hover:bg-gray-100"
              onClick={()=>{
                setOpenMenu(false);
                onEditSubject();
              }}>
                ✏ Edit
              </button>
              <button className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50"
              onClick={()=>{
                setOpenMenu(false);
                onDelete();
              }}>
                🗑 Delete
              </button>
                </div>
            )}

        </div>

      </div>

      {/* Chapters & Topics */}
      <div className="mt-3 space-y-3">
        {chapters?.length > 0 ? (
          chapters.map((chapter, index) => (
            <div key={index}>
              <p className="font-medium">{chapter.title || chapter.chapterName}</p>

              {chapter.topics?.length > 0 ? (
                <ul className="list-disc list-inside text-sm text-gray-600">
                  {chapter.topics.map((topic, i) => (
                    <li key={i}>{topic.name || topic}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-400 italic">
                  No topics added
                </p>
              )}
            </div>
          ))
        ) : (
          <p className="text-sm text-gray-400 italic">
            No chapters added yet
          </p>
        )}
      </div>
    </div>
  );
};

export default SyllabusCard;
