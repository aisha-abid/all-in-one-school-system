import React, { useEffect, useMemo, useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Button from '../components/Button'
import { useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import SyllabusCard from '../components/SyllabusCard'
import AddChapterModal from '../components/AddChapterModal'
import AddTopicModal from '../components/AddTopicModal'
import DeleteContentModal from '../components/DeleteContentModal'
import { fetchSyllabus } from '../features/syllabusThunk'
import { fetchTerms } from '../features/termThunk'

const ShowSyllabus = () => {
  const [activeSubject, setActiveSubject]=useState(null);
  const [activeSyllabusId, setActiveSyllabusId]=useState(null);
  const [modalType,setModalType]=useState(null);
  const [activeTerm,setActiveTerm]=useState("");
    const {classId} =useParams();
    const dispatch = useDispatch();
    const syllabusList=useSelector(state => state.syllabus.list);
    const terms = useSelector(state => state.term.list || []);

    useEffect(() => {
      dispatch(fetchSyllabus());
      dispatch(fetchTerms());
    }, [dispatch]);

    const syllabus=useMemo(()=>{
      return syllabusList.find(
        item => item.classId?._id === classId || item.classId === classId
      );
    }, [syllabusList,classId]);

    const className=useMemo(()=>{
      return syllabus?.classId?.name || `Class ${classId}`;
    }, [syllabus,classId]);

    const termOptions = useMemo(() => {
      return terms
        .map((t) => (t.name || "").trim())
        .filter(Boolean);
    }, [terms]);

    useEffect(() => {
      if (termOptions.length > 0 && !termOptions.includes(activeTerm)) {
        setActiveTerm(termOptions[0]);
      } else if (termOptions.length === 0 && activeTerm) {
        setActiveTerm("");
      }
    }, [termOptions, activeTerm]);

    const subjects=useMemo(()=>{
      const all = syllabus?.subjects || [];
      if (all.some(s => s.term)) {
        if (!activeTerm) return all;
        return all.filter(item => item.term === activeTerm);
      }
      return all;
    },[syllabus,activeTerm])

    const openChapterModal=(subject)=>{
      setActiveSubject(subject);
      setActiveSyllabusId(syllabus?._id || null);
      setModalType("chapter");
    };
    const openTopicModal=(subject)=>{
      setActiveSubject(subject);
      setActiveSyllabusId(syllabus?._id || null);
      setModalType("topic");
    };
    const closeModal=()=>{
      setActiveSubject(null);
      setActiveSyllabusId(null);
      setModalType(null);
    }
    const openDeleteModal=(subject)=>{
      setActiveSubject(subject);
      setActiveSyllabusId(syllabus?._id || null);
      setModalType("delete");
    }
  return (
    <div className='flex flex-col gap-2'>
        <HeadingNav text={` ${className} Syllabus`}/>
        <div className='flex items-center justify-center gap-2'>
        {termOptions.map((term) => (
          <Button key={term} text={term} onClick={() => setActiveTerm(term)} />
        ))}
        </div>

       {subjects.length >0 ? ( subjects.map( (subject)=>(
        <SyllabusCard
  key={subject._id || `${subject.subjectId}-${subject.term}`}
  subjectName={subject.subjectName || subject.subjectId?.name}
  term={subject.term || activeTerm}
  chapters={subject.chapters}

  onAddChapter={()=>openChapterModal(subject)}
  onAddTopic={()=>openTopicModal(subject)}
  onEditSubject={()=>console.log("Edit Subject",subject)}
  onDelete={()=>openDeleteModal(subject)}
  onAddClick={() => console.log("Add Content Clicked")}
/>))):(
  <p className='text-gray-400 italic text-center'>No Subjects added for yet classes</p>
)}

  {/* 🔻 MODALS — YAHAN PAR */}
      {modalType === "chapter" && (
        <AddChapterModal
          subject={activeSubject}
          syllabusId={activeSyllabusId}
          onClose={closeModal}
        />
      )}

      {modalType === "topic" && (
        <AddTopicModal
          subject={activeSubject}
          syllabusId={activeSyllabusId}
          onClose={closeModal}
        />
      )}
       
       {modalType === "delete" && (
  <DeleteContentModal
    subject={activeSubject}
    syllabusId={activeSyllabusId}
    onClose={closeModal}
  />
)} 
    </div>

  )
}

export default ShowSyllabus
