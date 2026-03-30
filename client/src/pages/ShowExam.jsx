import React, { useEffect, useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import HeadingNav from "../components/HeadingNav";
import Button from "../components/Button";
import Table from "../components/Table";
import MonthSelect from "../components/MonthSelect";
import AssessmentModal from "../components/AssessmentModal";
import { fetchAssessments, deleteAssessment } from "../features/assessmentThunk";
import { fetchTerms } from "../features/termThunk";

const ShowExam = () => {
  const { classId } = useParams();
  const dispatch = useDispatch();

  const assessments = useSelector(state => state.assessments.list);
  const classes = useSelector(state => state.classes.classes);
  const terms = useSelector(state => state.term.list);

  const [activeTab, setActiveTab] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState("");
  const [selectedTerm, setSelectedTerm] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [editingAssessment, setEditingAssessment] = useState(null);

  // Fetch assessments on tab/month/class change
  useEffect(() => {
    dispatch(
      fetchAssessments({
        classId,
        type: activeTab,
        month: selectedMonth,
        term: selectedTerm
      })
    );
    dispatch(fetchTerms());
  }, [dispatch, classId, activeTab, selectedMonth, selectedTerm]);


  const cls = classes.find(c => c._id=== classId);

  // Filter assessments by activeTab and month
  const filteredAssessments = useMemo(() => {
    return assessments.filter(a => {
      if (a.type !== activeTab) return false;
      if (activeTab === "monthly" && selectedMonth) {
        return a.month === selectedMonth;
      }
      if (selectedTerm) {
        return a.term === selectedTerm;
      }
      return true;
    });
  }, [assessments, activeTab, selectedMonth, selectedTerm]);

  const handleEdit = (assessment) => {
    setEditingAssessment(assessment);
    setActiveTab(assessment.type); // Switch tab automatically
    setOpenModal(true);
  };

  const columns = [
    { header: "Subject", accessor: "subject" },
    { header: "Type", accessor: "type" },
    { header: "Date", accessor: "date" },
    { header: "Marks", accessor: "marks" },
    {
      header: "Status",
      accessor: (row) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            row.status === "planned"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-green-100 text-green-700"
          }`}
        >
          {row.status}
        </span>
      )
    },
    {
      header: "Actions",
      accessor: (row) => (
        <div className="flex gap-2">
          <Button
            text="Edit"
            variant="primary"
            onClick={() => handleEdit(row)}
          />
          <Button
            text="Delete"
            variant="secondary"
            onClick={() => dispatch(deleteAssessment(row._id))}
          />
        </div>
      )
    }
  ];

  return (
    <div className="flex flex-col gap-3">
      <HeadingNav text={` ${cls?.name || classId} Exam`} />

      {/* Tab buttons */}
      <div className="flex gap-2">
        <Button
          text="Monthly"
          variant={activeTab === "monthly" ? "accent" : "secondary"}
          onClick={() => setActiveTab("monthly")}
        />
        <Button
          text="Mids"
          variant={activeTab === "mids" ? "accent" : "secondary"}
          onClick={() => setActiveTab("mids")}
        />
        <Button
          text="Finals"
          variant={activeTab === "finals" ? "accent" : "secondary"}
          onClick={() => setActiveTab("finals")}
        />
      </div>

      {/* Month select for monthly tests */}
      {activeTab === "monthly" && (
        <MonthSelect
          selectedMonth={selectedMonth}
          onMonthChange={setSelectedMonth}
        />
      )}

      <div className="w-full max-w-xs">
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Term
        </label>
        <select
          className="w-full border rounded-lg px-3 py-2"
          value={selectedTerm}
          onChange={(e) => setSelectedTerm(e.target.value)}
        >
          <option value="">All Terms</option>
          {terms.map(term => (
            <option key={term._id} value={term.name}>
              {term.name}
            </option>
          ))}
        </select>
      </div>

      {/* Add Assessment button */}
      <div className="flex justify-end">
        <Button text="Add Assessment" onClick={() => setOpenModal(true)} />
      </div>

      {/* Table showing assessments */}
      {filteredAssessments.length === 0 ? (
        <p className="text-center text-gray-400 mt-6">
          No assessments found for this type/month
        </p>
      ) : (
        <Table columns={columns} data={filteredAssessments} />
      )}

      {/* Modal for Add/Edit */}
      {openModal && (
        <AssessmentModal
          classId={classId}
          editData={editingAssessment}
          onClose={() => {
            setOpenModal(false);
            setEditingAssessment(null);
          }}
        />
      )}
    </div>
  );
};

export default ShowExam;
