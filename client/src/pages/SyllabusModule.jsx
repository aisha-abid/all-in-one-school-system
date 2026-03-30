import React, { useEffect, useMemo, useState} from 'react'
import HeadingNav from '../components/HeadingNav'
import Button from '../components/Button'
import Search from '../components/Search'
import ClassSelect from '../components/ClassSelect'
import AddSyllabusModal from '../components/AddSyllabusModal'
import { useDispatch, useSelector } from 'react-redux'
import Table from '../components/Table'
import { useNavigate } from 'react-router-dom'
import AddPlanModal from '../components/AddPlanModal'
import useDeleteModal from '../hooks/useDeleteModal'
import DeleteModal from '../components/DeleteModal'
import { deletePlan, fetchPlans } from '../features/academicThunk'
import { addSyllabus, deleteSyllabus, fetchSyllabus } from '../features/syllabusThunk'
import { fetchClasses } from '../features/classThunks'
import { fetchSubjects } from '../features/subjectThunk'
import { fetchTerms } from '../features/termThunk'

const SyllabusModule = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);
  const basePath = user?.role === "principal" ? "/admin" : "/assistant";
  const {openDeleteModal,handleDeleteClick,confirmDelete,closeDeleteModal}=useDeleteModal((id)=>dispatch(deletePlan(id)));
  const {
  openDeleteModal:openDeleteProgress,
  handleDeleteClick:handleDeleteProgress,
  confirmDelete:confirmDeleteProgress,
  closeDeleteModal:closeDeleteProgress
} = useDeleteModal((id)=> dispatch(deleteSyllabus(id)));

  
  const syllabusList = useSelector(state => state.syllabus.list);
  const classList = useSelector(state => state.classes.classes || []);
  const progressData=useSelector(state=>state.academicPlan.plans)
  const terms = useSelector(state => state.term.list || []);
  const subjectsByClass = useSelector(state => state.subjects.subjectsByClass)
  const [activeTab, setActiveTab] = useState("syllabus")
  const [openModal, setOpenModal] = useState(false);
  const [openPlanModal, setOpenPlanModal] = useState(false);
  
  // Syllabus Tab Filters
  const [selectedClass,setSelectedClass]=useState("");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Progress Tab Filters
  const [progressSearchTerm, setProgressSearchTerm] = useState("");
  const [progressSelectedClass, setProgressSelectedClass] = useState("");
  const [activeTerm, setActiveTerm] = useState("all"); // all, Term 1, Term 2, etc.
  const [selectedSubjectTab, setSelectedSubjectTab] = useState("all"); // all or specific subject
  
  // Report Tab Filters
  const [reportSelectedClass, setReportSelectedClass] = useState("");
  
  // Edit Plan Data
  const [editPlanData, setEditPlanData] = useState(null);

  // fetch all data on component mount 
  useEffect(()=>{
    dispatch(fetchClasses());
    dispatch(fetchSubjects());
    dispatch(fetchSyllabus());
    dispatch(fetchPlans());
    dispatch(fetchTerms());
  },[dispatch])

  const termOptions = useMemo(() => {
        return terms
          .map((t) => (t.name || "").trim())
          .filter(Boolean);
      }, [terms]);

  const validClassIds = useMemo(
    () => new Set(classList.map((cls) => String(cls._id))),
    [classList]
  );

  const scopedSyllabusList = useMemo(
    () =>
      syllabusList.filter((row) => {
        const rowClassId = String(row.classId?._id || row.classId || "");
        return !validClassIds.size || validClassIds.has(rowClassId);
      }),
    [syllabusList, validClassIds]
  );

  const scopedProgressData = useMemo(
    () =>
      progressData.filter((row) => {
        const rowClassId = String(row.classId?._id || row.classId || "");
        return !validClassIds.size || validClassIds.has(rowClassId);
      }),
    [progressData, validClassIds]
  );

   useEffect(() => {
        if (activeTerm !== "all" && termOptions.length > 0 && !termOptions.includes(activeTerm)) {
          setActiveTerm("all");
        } else if (termOptions.length === 0 && activeTerm !== "all") {
          setActiveTerm("all");
        }
      }, [termOptions, activeTerm]);

// Refresh when modal closes(after adding new data)
useEffect(()=>{
  if(!openModal && !openPlanModal){
    dispatch(fetchSyllabus());
    dispatch(fetchPlans());
  }
},[openModal,openPlanModal,dispatch]);

  const handleAddSyllabus = async (data) => {
    const result=await dispatch(addSyllabus(data)).unwrap();
    dispatch(fetchSyllabus());
    return result;
  }

  const handleViewClass = (classId) => {
    navigate(`${basePath}/syllabus/${classId}`)
  }

  const handleEditPlan = (plan) => {
    setEditPlanData(plan);
    setOpenPlanModal(true);
  };

  const handleClosePlanModal = () => {
    setOpenPlanModal(false);
    setEditPlanData(null);
  };

  // ========== SYLLABUS TAB FILTERS ==========
  const filteredSyllabusList = scopedSyllabusList.filter((row) => {
    const matchesClass =
      !selectedClass ||
      row.classId?._id === selectedClass ||
      row.classId === selectedClass;

    if (!matchesClass) return false;

    if (!searchTerm.trim()) return true;

    const term = searchTerm.trim().toLowerCase();
    const className = row.classId?.name?.toLowerCase() || "";
    const subjectNames = (row.subjects || [])
      .map((s) => (s.subjectId?.name || s.subjectName || "").toLowerCase())
      .join(" ");

    return className.includes(term) || subjectNames.includes(term);
  });

  // ========== GET SUBJECTS FOR SELECTED CLASS ==========
  const getSubjectsForClass = () => {
    if (!progressSelectedClass) return [];
    
    const classEntry = subjectsByClass.find(
      c => c.classId === progressSelectedClass || c.classId?._id === progressSelectedClass
    );
    
    return classEntry?.subjects || [];
  };

  const availableSubjects = getSubjectsForClass();

  // ========== PROGRESS TAB FILTERS (with Term & Subject tabs) ==========
  const filteredProgressData = scopedProgressData.filter((row) => {
    const rowClassId = row.classId?._id || row.classId;
    
    // Class filter
    const matchesClass =
      !progressSelectedClass ||
      rowClassId === progressSelectedClass;

    if (!matchesClass) return false;

    const rowTerm = (row.term || "").trim();
    const matchesTerm = activeTerm === "all" || !activeTerm || rowTerm === activeTerm;
    if (!matchesTerm) return false;

    // Subject filter
    const rowSubjectId = row.subjectId?._id || row.subjectId;
    const matchesSubject =
      selectedSubjectTab === "all" ||
      rowSubjectId === selectedSubjectTab;
    
    if (!matchesSubject) return false;

    // Search filter
    if (!progressSearchTerm.trim()) return true;

    const term = progressSearchTerm.trim().toLowerCase();
    const cls = scopedSyllabusList.find(s => (s.classId?._id || s.classId) === rowClassId);
    const className = (row.classId?.name || cls?.classId?.name || "").toLowerCase();
    const month = (row.month || "").toLowerCase();
    const chapter = (row.chapter || "").toLowerCase();
    const teacher = (row.teacher || "").toLowerCase();
    
    return className.includes(term) || 
           month.includes(term) || 
           chapter.includes(term) || 
           teacher.includes(term);
  });

  const getTotals = (row) => {
    const subjects = row?.subjects || [];
    const totalSubjects = subjects.length;
    const totalChapters = subjects.reduce(
      (sum, s) => sum + (s.chapters?.length || 0),
      0
    );
    const totalTopics = subjects.reduce(
      (sum, s) =>
        sum +
        (s.chapters || []).reduce(
          (cSum, c) => cSum + (c.topics?.length || 0),
          0
        ),
      0
    );

    return {
      totalSubjects: row?.totalSubjects ?? totalSubjects,
      totalChapters: row?.totalChapters ?? totalChapters,
      totalTopics: row?.totalTopics ?? totalTopics
    };
  };

  // ========== REPORT TAB CALCULATIONS ==========
  const getOverallStats = () => {
    const total = scopedProgressData.length;
    const completed = scopedProgressData.filter(p => p.status === "Completed").length;
    const inProgress = scopedProgressData.filter(p => p.status === "In Progress").length;
    const pending = scopedProgressData.filter(p => p.status === "Pending").length;
    const completionRate = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;

    return { total, completed, inProgress, pending, completionRate };
  };

  const generateClassWiseReport = () => {
    const classMap = {};
    
    scopedProgressData.forEach(plan => {
      const rowClassId = plan.classId?._id || plan.classId;
      const cls = scopedSyllabusList.find(s => (s.classId?._id || s.classId) === rowClassId);
      const className = plan.classId?.name || cls?.classId?.name || "Unknown";
      
      if (!classMap[className]) {
        classMap[className] = {
          className,
          classId: rowClassId,
          total: 0,
          completed: 0,
          inProgress: 0,
          pending: 0
        };
      }
      
      classMap[className].total++;
      if (plan.status === "Completed") classMap[className].completed++;
      if (plan.status === "In Progress") classMap[className].inProgress++;
      if (plan.status === "Pending") classMap[className].pending++;
    });
    
    return Object.values(classMap).map(cls => ({
      ...cls,
      completionRate: cls.total > 0 
        ? ((cls.completed / cls.total) * 100).toFixed(1)
        : 0
    }));
  };

  const classWiseReport = generateClassWiseReport().filter(row => {
    if (!reportSelectedClass) return true;
    return row.classId === reportSelectedClass;
  });

  const overallStats = getOverallStats();

  const syllabusColumns = [
    { header: "Class", accessor: (row) => row.classId?.name },
    { header: "Total Subjects", accessor: (row) => getTotals(row).totalSubjects },
    { header: "Total Chapters", accessor: (row) => getTotals(row).totalChapters },
    { header: "Total Topics", accessor: (row) => getTotals(row).totalTopics },
    {
      header: "Action",
      accessor: (row) => (
        <div className='flex gap-2'>
        <Button text="View" variant='primary' onClick={() => handleViewClass(row.classId?._id || row.classId)} />
        <Button text="Delete" variant='secondary' onClick={()=>handleDeleteProgress(row.classId?._id || row.classId)}/>
        </div>
      )
    }
  ]

  const progressColumns=[
    {header:"Month",accessor:"month"},
    {header:"Class",accessor: (row)=>{
      const rowClassId = row.classId?._id || row.classId;
      const cls=scopedSyllabusList.find(s=> (s.classId?._id || s.classId)===rowClassId);
      return row.classId?.name || cls?.classId?.name || "N/A"
    }},
    {header:"Subject",accessor: (row)=>{
      const rowClassId = row.classId?._id || row.classId;
      const rowSubjectId = row.subjectId?._id || row.subjectId;
      const classEntry = subjectsByClass.find(
      c => c.classId === rowClassId || c.classId?._id === rowClassId
    );
      const subject = classEntry?.subjects?.find(
      s => (s._id || s.id) === rowSubjectId
    );
      return subject?.name || "N/A";
    }},
    {header:"Chapter",accessor:"chapter"},
    {header:"Teacher",accessor:(row)=>{
      if (row.teacher && typeof row.teacher === "object") {
        return row.teacher.teacherName || "N/A"
      }
      const rowClassId = row.classId?._id || row.classId
      const rowSubjectId = row.subjectId?._id || row.subjectId
      const classEntry = subjectsByClass.find(
        c => c.classId === rowClassId || c.classId?._id === rowClassId
      )
      const subject = classEntry?.subjects?.find(
        s => (s._id || s._id) === rowSubjectId
      )
      return subject?.teacher?.teacherName || row.teacher || "N/A"
    }},
    {header:"Status",accessor:(row)=>(
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
        row.status === "Completed" ? "bg-green-100 text-green-700" :
        row.status === "In Progress" ? "bg-yellow-100 text-yellow-700" :
        "bg-gray-100 text-gray-700"
      }`}>
        {row.status}
      </span>
    )},
    {
      header:"Actions",
      accessor:(row)=>(
        <div className="flex gap-2">
        <Button text="Edit" variant='primary' onClick={() => handleEditPlan(row)} />
        <Button text="Delete" variant='secondary' 
        onClick={() => handleDeleteClick(row._id)} />
      </div>
      )
    }
  ]

  const reportColumns = [
    { header: "Class", accessor: "className" },
    { header: "Total Plans", accessor: "total" },
    { header: "Completed", accessor: "completed" },
    { header: "In Progress", accessor: "inProgress" },
    { header: "Pending", accessor: "pending" },
    { 
      header: "Completion Rate", 
      accessor: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-20 bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full" 
              style={{width: `${row.completionRate}%`}}
            />
          </div>
          <span className="text-sm font-medium">{row.completionRate}%</span>
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-3">
      <HeadingNav text="Syllabus Management" />

      <div className="flex justify-center gap-2">
        <Button
          text="Syllabus"
          variant={activeTab === "syllabus" ? "accent" : "secondary"}
          onClick={() => setActiveTab("syllabus")}
        />
        <Button text="Progress"
        variant={activeTab=== "progress" ? "accent" :"secondary"}
        onClick={()=>setActiveTab("progress")}/>
        <Button text="Report" 
        variant={activeTab === "report" ? "accent" : "secondary"} 
        onClick={()=>setActiveTab("report")}/>
      </div>

      {/* ========== SYLLABUS TAB ========== */}
      {activeTab === "syllabus" && (
        <>
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Search
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                placeholder="Search by class or subject"
               />
              <ClassSelect 
               selectedClass={selectedClass} 
              onClassChange={setSelectedClass}/>
            </div>

            <Button text="Add Syllabus" onClick={() => setOpenModal(true)} />
          </div>

          <Table columns={syllabusColumns} data={filteredSyllabusList} />
        </>
      )}

      {/* ========== PROGRESS TAB ========== */}
      {activeTab==="progress" && (
        <>
          {/* Info Banner */}
          <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-lg">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"/>
              </svg>
              <div>
                <h4 className="font-semibold text-blue-900 mb-1">Academic Progress Tracking</h4>
                <p className="text-sm text-blue-800 leading-relaxed">
                  Create monthly plans to organize syllabus coverage. Select a class, subject, and term, then assign specific chapters to target months. 
                  Track completion status to monitor academic progress throughout the year.
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <Search 
                searchTerm={progressSearchTerm}
                onSearchChange={setProgressSearchTerm}
                placeholder="Search by class, month, chapter..."
              />
              <ClassSelect 
                selectedClass={progressSelectedClass}
                onClassChange={(value) => {
                  setProgressSelectedClass(value);
                  setSelectedSubjectTab("all"); // Reset subject tab when class changes
                }}
              />
            </div>
            <Button text="Add Plan" onClick={() => {
              setEditPlanData(null);
              setOpenPlanModal(true);
            }}/>
          </div>

          {/* Term Tabs */}
          <div className='flex items-center justify-center gap-2'>
        <Button text="All Terms" variant={activeTerm === "all" ? 'accent' : 'secondary'} onClick={() => setActiveTerm("all")} />
        {termOptions.map((term) => (
          <Button key={term} text={term} variant={activeTerm === term ? 'accent' : 'secondary'} onClick={() => setActiveTerm(term)} />
        ))}
        </div>
        
          {/* Subject Tabs (only show when class is selected) */}
          {progressSelectedClass && availableSubjects.length > 0 && (
            <div className="flex gap-2 flex-wrap mb-2">
              <button
                onClick={() => setSelectedSubjectTab("all")}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedSubjectTab === "all"
                    ? "bg-green-600 text-white shadow-sm"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All Subjects
              </button>
              {availableSubjects.map(subject => (
                <button
                  key={subject._id || subject.id}
                  onClick={() => setSelectedSubjectTab(subject._id || subject.id)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedSubjectTab === (subject._id || subject.id)
                      ? "bg-green-600 text-white shadow-sm"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {subject.name}
                </button>
              ))}
            </div>
          )}

          {/* Empty State */}
          {filteredProgressData.length === 0 && (
            <div className="text-center py-16 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">No Plans Found</h3>
              <p className="text-gray-500 mb-4">
                {progressSelectedClass 
                  ? "No plans created for the selected filters" 
                  : "Start planning your academic progress by creating your first monthly plan"}
              </p>
              <Button text="Create First Plan" onClick={() => {
                setEditPlanData(null);
                setOpenPlanModal(true);
              }}/>
            </div>
          )}

          {filteredProgressData.length > 0 && (
            <Table columns={progressColumns} data={filteredProgressData}/>
          )}
        </>
      )}

      {/* ========== REPORT TAB ========== */}
      {activeTab === "report" && (
        <>
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200 shadow-sm">
              <h3 className="text-xs font-medium text-blue-700 mb-1">Total Plans</h3>
              <p className="text-3xl font-bold text-blue-900">{overallStats.total}</p>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200 shadow-sm">
              <h3 className="text-xs font-medium text-green-700 mb-1">Completed</h3>
              <p className="text-3xl font-bold text-green-900">{overallStats.completed}</p>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 rounded-lg border border-yellow-200 shadow-sm">
              <h3 className="text-xs font-medium text-yellow-700 mb-1">In Progress</h3>
              <p className="text-3xl font-bold text-yellow-900">{overallStats.inProgress}</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border border-gray-200 shadow-sm">
              <h3 className="text-xs font-medium text-gray-700 mb-1">Pending</h3>
              <p className="text-3xl font-bold text-gray-900">{overallStats.pending}</p>
            </div>
          </div>
          
          <div className="bg-white p-5 rounded-lg border shadow-sm mb-4">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-semibold text-gray-800">Overall Completion Rate</h3>
              <span className="text-2xl font-bold text-green-600">{overallStats.completionRate}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-6 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-green-400 to-green-600 h-6 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                style={{width: `${overallStats.completionRate}%`}}
              >
                {overallStats.completionRate > 10 && (
                  <span className="text-white text-xs font-bold">{overallStats.completionRate}%</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-gray-800">Class-wise Progress Report</h3>
            <ClassSelect 
              selectedClass={reportSelectedClass}
              onClassChange={setReportSelectedClass}
            />
          </div>

          <Table columns={reportColumns} data={classWiseReport} />
          
          {classWiseReport.length === 0 && (
            <p className="text-center text-gray-500 py-8">No report data available</p>
          )}
        </>
      )}

      {/* ========== MODALS ========== */}
      {openModal && (
        <AddSyllabusModal
          onClose={() => setOpenModal(false)}
          onAdd={handleAddSyllabus}
        />
      )}

      {openPlanModal && (
        <AddPlanModal 
          onClose={handleClosePlanModal} 
          editData={editPlanData}
        />
      )}

      {openDeleteProgress && (
      <DeleteModal 
      isOpen={openDeleteProgress}
      message='Are you sure you want to delete this Syllabus module fully including all subjects and their topics?'
      onClose={closeDeleteProgress}
      onConfirm={confirmDeleteProgress}
      />)}

      {openDeleteModal && (
      <DeleteModal 
      isOpen={openDeleteModal}
      message='Are you sure you want to delete this Plan?'
      onClose={closeDeleteModal}
      onConfirm={confirmDelete}
      />)}
    </div>
  )
}

export default SyllabusModule

