// import React, { useState } from 'react'

// const AddSyllabus = ({ type, chapters = [], onClose, onSubmit }) => {
//   const [chapterName, setChapterName] = useState("");
//   const [topicName, setTopicName] = useState("");
//   const [selectedChapter, setSelectedChapter] = useState("");
//   const handleSubmit=()=>{
//     if(type=="chapter" && !chapterName) return;
//     if(type==="topic" && (!topicName || !selectedChapter)) return;

//     onSubmit(
//         type === "chapter"
//         ? {chapterName}
//         : {chapterId:selectedChapter,topicName}
//     );
//     onClose();
//   } 
//   return (
//     <div className='fixed inset-0 bg-black/40 flex items-center justify-center z-50'>
//         <div className='bg-white w-[350px] rounded-xl p-5'>
//             <h2 className='text-lg font-semibold mb-4'>
//                 {type === "chapter" ? "Add Chapter" : "Add Topic"}
//             </h2>
//             {/* Add Chapter */}
//             {type==="chapter" && (
//                 <input
//                 type='text'
//                 placeholder='ChapterName'
//                 className="w-full border rounded p-2 mb-4"
//                 value={chapterName}
//                 onChange={(e)=>setChapterName(e.target.value)}/>
//             )}

//               {/* Add Topic */}
//         {type === "topic" && (
//           <>
//             <select
//               className="w-full border rounded p-2 mb-3"
//               value={selectedChapter}
//               onChange={(e) => setSelectedChapter(e.target.value)}
//             >
//               <option value="">Select Chapter</option>
//               {chapters.map((ch) => (
//                 <option key={ch._id} value={ch._id}>
//                   {ch.chapterName}
//                 </option>
//               ))}
//             </select>


//             <input
//               type="text"
//               placeholder="Topic name"
//               className="w-full border rounded p-2"
//               value={topicName}
//               onChange={(e) => setTopicName(e.target.value)}
//             />
//           </>
//         )}
// {/* Actions */}
//         <div className="flex justify-end gap-2 mt-5">
//           <button
//             className="px-4 py-2 text-sm rounded bg-gray-200"
//             onClick={onClose}
//           >
//             Cancel
//           </button>
//           <button
//             className="px-4 py-2 text-sm rounded bg-blue-600 text-white"
//             onClick={handleSubmit}
//           >
//             Add
//           </button>
//         </div>



//         </div>
//     </div>
//   )
// }

// export default AddSyllabus

import React, { useState } from 'react'

const AddSyllabus = ({ type, chapters = [], onClose, onSubmit }) => {
  const [chapterName, setChapterName] = useState("");
  const [topicName, setTopicName] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});

  const validateField = (name, value) => {
    if (type === "chapter" && name === "chapterName") {
      return !value.trim() ? "Chapter name is required" : "";
    }
    if (type === "topic") {
      if (name === "selectedChapter") {
        return !value ? "Please select a chapter" : "";
      }
      if (name === "topicName") {
        return !value.trim() ? "Topic name is required" : "";
      }
    }
    return "";
  };

  const handleBlur = (field) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    
    let value;
    if (field === "chapterName") value = chapterName;
    if (field === "topicName") value = topicName;
    if (field === "selectedChapter") value = selectedChapter;
    
    setErrors(prev => ({ ...prev, [field]: validateField(field, value) }));
  };

  const handleSubmit = () => {
    // Mark all as touched
    if (type === "chapter") {
      setTouched({ chapterName: true });
      const error = validateField("chapterName", chapterName);
      if (error) {
        setErrors({ chapterName: error });
        return;
      }
    } else {
      setTouched({ selectedChapter: true, topicName: true });
      const chapterError = validateField("selectedChapter", selectedChapter);
      const topicError = validateField("topicName", topicName);
      
      if (chapterError || topicError) {
        setErrors({ selectedChapter: chapterError, topicName: topicError });
        return;
      }
    }

    onSubmit(
      type === "chapter"
        ? { chapterName }
        : { chapterId: selectedChapter, topicName }
    );
    onClose();
  };

  return (
    <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50'>
      <div className='bg-white w-[400px] rounded-lg shadow-xl'>
        
        {/* Header */}
        <div className='bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-4 rounded-t-lg'>
          <h2 className='text-lg font-semibold'>
            {type === "chapter" ? "Add New Chapter" : "Add New Topic"}
          </h2>
          <p className='text-blue-100 text-sm mt-1'>
            {type === "chapter" 
              ? "Add a chapter to organize your syllabus content"
              : "Add a topic under a specific chapter"}
          </p>
        </div>

        {/* Body */}
        <div className='p-6 space-y-4'>
          
          {/* Add Chapter */}
          {type === "chapter" && (
            <div>
              <label className='block text-sm font-medium text-gray-700 mb-1.5'>
                Chapter Name <span className='text-red-500'>*</span>
              </label>
              <input
                type='text'
                placeholder='e.g., Introduction to Physics'
                className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                  touched.chapterName && errors.chapterName 
                    ? 'border-red-500 bg-red-50' 
                    : 'border-gray-300'
                }`}
                value={chapterName}
                onChange={(e) => {
                  setChapterName(e.target.value);
                  if (touched.chapterName) {
                    setErrors(prev => ({ 
                      ...prev, 
                      chapterName: validateField("chapterName", e.target.value) 
                    }));
                  }
                }}
                onBlur={() => handleBlur("chapterName")}
              />
              {touched.chapterName && errors.chapterName && (
                <p className='text-red-500 text-xs mt-1 flex items-center gap-1'>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                  </svg>
                  {errors.chapterName}
                </p>
              )}
            </div>
          )}

          {/* Add Topic */}
          {type === "topic" && (
            <>
              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1.5'>
                  Select Chapter <span className='text-red-500'>*</span>
                </label>
                <select
                  className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                    touched.selectedChapter && errors.selectedChapter
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-300'
                  }`}
                  value={selectedChapter}
                  onChange={(e) => {
                    setSelectedChapter(e.target.value);
                    if (touched.selectedChapter) {
                      setErrors(prev => ({ 
                        ...prev, 
                        selectedChapter: validateField("selectedChapter", e.target.value) 
                      }));
                    }
                  }}
                  onBlur={() => handleBlur("selectedChapter")}
                >
                  <option value="">-- Select Chapter --</option>
                  {chapters.map((ch) => (
                    <option key={ch._id} value={ch._id}>
                      {ch.chapterName || ch.title}
                    </option>
                  ))}
                </select>
                {touched.selectedChapter && errors.selectedChapter && (
                  <p className='text-red-500 text-xs mt-1 flex items-center gap-1'>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                    </svg>
                    {errors.selectedChapter}
                  </p>
                )}
              </div>

              <div>
                <label className='block text-sm font-medium text-gray-700 mb-1.5'>
                  Topic Name <span className='text-red-500'>*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g., Newton's Laws of Motion"
                  className={`w-full border rounded-lg px-3 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none transition ${
                    touched.topicName && errors.topicName
                      ? 'border-red-500 bg-red-50'
                      : 'border-gray-300'
                  }`}
                  value={topicName}
                  onChange={(e) => {
                    setTopicName(e.target.value);
                    if (touched.topicName) {
                      setErrors(prev => ({ 
                        ...prev, 
                        topicName: validateField("topicName", e.target.value) 
                      }));
                    }
                  }}
                  onBlur={() => handleBlur("topicName")}
                />
                {touched.topicName && errors.topicName && (
                  <p className='text-red-500 text-xs mt-1 flex items-center gap-1'>
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                    </svg>
                    {errors.topicName}
                  </p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className='bg-gray-50 px-6 py-4 rounded-b-lg border-t flex justify-end gap-3'>
          <button
            className="px-5 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors font-medium text-gray-700"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm hover:shadow-md"
            onClick={handleSubmit}
          >
            Add {type === "chapter" ? "Chapter" : "Topic"}
          </button>
        </div>

      </div>
    </div>
  )
}

export default AddSyllabus