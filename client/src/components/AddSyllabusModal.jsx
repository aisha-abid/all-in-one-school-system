import React, { useState, useEffect } from 'react';
import Button from './Button';
import { useSelector } from 'react-redux';

const AddSyllabusModal = ({ onClose, onAdd }) => {

  const classList = useSelector(state => state.classes.classes);
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass);
  const terms=useSelector(state=>state.term.list);
  const syllabusList = useSelector(state => state.syllabus.list);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTerm, setSelectedTerm] = useState("");
//   const [description, setDescription] = useState("");
//   const [file, setFile] = useState(null);

  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);

  const [chapterTitle, setChapterTitle] = useState("");
  const [topicInput, setTopicInput] = useState("");
  const [formError, setFormError] = useState("");

  // Load subjects when class changes
  useEffect(() => {
    if (selectedClass) {
      const cls = subjectsByClass.find(
        c => c.classId === selectedClass || c.classId?._id === selectedClass);
      setSubjects(cls ? cls.subjects : []);
      setSelectedSubject("");
    } else {
      setSubjects([]);
      setSelectedSubject("");
    }
  }, [selectedClass, subjectsByClass]);

  // Add new chapter
  const addChapter = () => {
    const title = chapterTitle.trim();
    if (!title) return alert("Enter chapter title");

    const alreadyExists = chapters.some(
      ch => ch.title?.trim().toLowerCase() === title.toLowerCase()
    );
    if (alreadyExists) {
      setFormError(`"${title}" chapter already added.`);
      return;
    }
    setFormError("");

    setChapters(prev=> [
      ...prev,
      {
        title,
        topics: [],
      },
    ]);

    setChapterTitle("");
  };

  // Add topic inside last added chapter
  const addTopic = (chapterIndex) => {
    if (!topicInput.trim()) return alert("Enter topic");

    setChapters(prev=>
      prev.map((ch,i) =>
        i === chapterIndex
          ? {
              ...ch,
              topics: [
                ...ch.topics,
                topicInput
              ],
            }
          : ch
      )
    );

    setTopicInput("");
  };


  // Submit full syllabus
  const handleSubmit = async () => {
    if (!selectedClass || !selectedSubject || !selectedTerm || chapters.length === 0) {
      return alert("Please complete all fields.");
    }

    const existingSubjectTerm = syllabusList.find(syl => {
      const sameClass = (syl.classId?._id || syl.classId) === selectedClass;
      if (!sameClass) return false;
      return (syl.subjects || []).some(sub =>
        (sub.subjectId?._id || sub.subjectId) === selectedSubject &&
        (sub.term || "").trim().toLowerCase() === selectedTerm.trim().toLowerCase()
      );
    });

    if (existingSubjectTerm) {
      setFormError("This subject syllabus is already added for the selected term.");
      return;
    }

    const duplicateChapter = chapters.find((ch, index) =>
      chapters.findIndex(
        item => item.title?.trim().toLowerCase() === ch.title?.trim().toLowerCase()
      ) !== index
    );
    if (duplicateChapter) {
      setFormError(`"${duplicateChapter.title}" chapter is duplicated.`);
      return;
    }


    const payload={
     classId: (selectedClass),
      subjectId:(selectedSubject),
      subjectName: subjects.find(s => s._id === selectedSubject)?.name || "",
      term:selectedTerm,
      chapters: chapters.map(ch=> ({
        title:ch.title,
        topics:ch.topics.map(t=> ({name:t}))
      }))
    }
    try {
      await onAdd(payload);
      onClose();
    } catch (error) {
      setFormError(error?.message || error || "Failed to save syllabus");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 flex justify-center items-center">
      <div className="bg-white p-6 rounded-lg shadow-lg w-[450px] max-h-[80vh] overflow-y-auto">

        <h2 className="text-xl font-semibold mb-4">Add Syllabus</h2>

        {/* Class Select */}
        <label className="block mb-2 text-sm font-medium">Class</label>
        <select
          className="border p-2 rounded w-full mb-3"
          value={selectedClass}
          onChange={(e) => setSelectedClass(e.target.value)}
        >
          <option value="">Select Class</option>
          {classList.map(cls => (
            <option key={cls._id} value={cls._id}>
              {cls.name}
            </option>
          ))}
        </select>

        {/* Subject Select */}
        <label className="block mb-2 text-sm font-medium">Subject</label>
        <select
          className="border p-2 rounded w-full mb-3"
          value={selectedSubject}
          onChange={(e) => setSelectedSubject(e.target.value)}
          disabled={!selectedClass}
        >
          <option value="">Select Subject</option>
          {subjects.map(sub => (
            <option key={sub._id} value={sub._id}>
              {sub.name}
            </option>
          ))}
        </select>

        {/* Term Select */}
        <label className="block mb-2 text-sm font-medium">Term</label>
        <select
          className="border p-2 rounded w-full mb-4"
          value={selectedTerm}
          onChange={(e) => setSelectedTerm(e.target.value)}
        >
          <option value="">Select Term</option>
          {
            terms.map(term => (
              <option key={term._id} value={term.name}>{term.name}</option>
            ))
          }
        </select>

         {/* Add Chapter */}
        <label className="block mb-2 text-sm font-medium">Add Chapter</label>
        <div className="flex gap-2 mb-4">
          <input
            type="text"
            className="border p-2 rounded w-full"
            placeholder="Chapter Title"
            value={chapterTitle}
            onChange={(e) => setChapterTitle(e.target.value)}
          />
          <Button text="Add" variant="primary" onClick={addChapter} />
        </div>


         {/* Chapter + Topics UI */}
        {chapters.map((chapter,index) => (
          <div key={index} className="border p-3 rounded mb-4 bg-gray-50">
            <h3 className="font-semibold">{chapter.title}</h3>

            {/* Topic Input */}
            <div className="flex gap-2 my-2">
              <input
                type="text"
                className="border p-2 rounded w-full"
                placeholder="Add Topic"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
              />
              <Button text="+" variant="accent" onClick={() => addTopic(index)} />
            </div>


             {/* Topics List */}
            <ul className="ml-4 text-sm">
              {chapter.topics.map((t,i) => (
                <li key={i}>• {t}</li>
              ))}
            </ul>
          </div>
        ))}  

        {formError && (
          <p className="text-sm text-red-600 mb-2">{formError}</p>
        )}


        {/* Description */}
        {/* <label className="block mb-2 text-sm font-medium">Syllabus Description</label>
        <textarea
          className="border rounded w-full p-2 h-24 mb-3"
          placeholder="Enter syllabus details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        /> */}

        {/* File Upload */}
        {/* <label className="block mb-2 text-sm font-medium">Upload PDF (optional)</label>
        <input
          type="file"
          accept="application/pdf"
          className="mb-4"
          onChange={(e) => setFile(e.target.files[0])}
        /> */}

        {/* Buttons */}
        <div className="flex justify-end gap-2">
          <Button text="Cancel" variant="secondary" onClick={onClose} />
          <Button text="Save" variant="primary" onClick={handleSubmit} />
        </div>

      </div>
    </div>
  );
};

export default AddSyllabusModal;
