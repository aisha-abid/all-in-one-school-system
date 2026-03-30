import React, { useState } from 'react'
import HeadingNav from '../components/HeadingNav'
import Table from '../components/Table';
import Button from '../components/Button';
import AddTermModal from '../components/AddTermModal';
import { useDispatch, useSelector } from 'react-redux';
import DeleteModal from '../components/DeleteModal';
import { fetchTerms, removeTerm } from '../features/termThunk';
import { useEffect } from 'react';
import { toast } from "react-toastify";

const TermManagement = () => {
    const dispatch=useDispatch();
    useEffect(()=>{
        dispatch(fetchTerms());
    },[dispatch])
    const termList=useSelector(state=>state.term.list || []);
    const loading=useSelector(state=>state.term.loading);
    const error=useSelector(state=>state.term.error);
    const [openModal, setOpenModal]=useState(false);
    const [openDeleteModal,setOpenDeleteModal]=useState(false);
    const [deleteId,setDeleteId]=useState(null);
    const [editTerm, setEditTerm]=useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick=(id)=>{
      setDeleteId(id);
      setOpenDeleteModal(true);
    }
    const confirmDelete=async ()=>{
      if (!deleteId || isDeleting) return;
      try {
        setIsDeleting(true);
        await dispatch(removeTerm(deleteId)).unwrap();
        await dispatch(fetchTerms()).unwrap();
        setOpenDeleteModal(false);
        setDeleteId(null);
        toast.success("Term deleted successfully.");
      } catch (err) {
        toast.error(typeof err === "string" ? err : err?.message || "Failed to delete term.");
      } finally {
        setIsDeleting(false);
      }
    }
    const handleEdit=(row)=>{
    setEditTerm(row);
    setOpenModal(true);
  }
    const activeTerms = termList.filter((term) => term.status === "Active").length;
    const upcomingTerms = termList.filter((term) => term.status === "Upcoming").length;
    const completedTerms = termList.filter((term) => term.status === "Completed").length;
    const columns=[
        {header:"Term",accessor:(row)=>(
          <span className="whitespace-nowrap font-medium text-secondary">{row.name}</span>
        )},
        {header:"Start Date",accessor:(row)=>
            new Date(row.startDate).toLocaleDateString("en-US",{
                day:"2-digit",
                month:"long",
                year:"numeric",
            }),
        },
        {header:"End Date",accessor:(row)=>
            new Date(row.endDate).toLocaleDateString("en-US",{
                day:"2-digit",
                month:"long",
                year:"numeric"
            })
        },
        {header:"Exam",accessor:"exam"},
        {header:"Status",accessor:(row)=>(
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
            row.status === "Active"
              ? "bg-emerald-50 text-emerald-700"
              : row.status === "Upcoming"
              ? "bg-blue-50 text-blue-700"
              : "bg-gray-100 text-gray-700"
          }`}>
            {row.status}
          </span>
        )},
    ]
  return (
    <div className='flex flex-col gap-4'>
        <HeadingNav text="Term Management"/>
        <div className="flex flex-wrap gap-3 px-1">
          <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2 text-sm">
            <span className="font-medium text-blue-500">Total Terms</span>
            <p className="text-xl font-bold text-blue-700">{termList.length}</p>
          </div>
          <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2 text-sm">
            <span className="font-medium text-emerald-500">Active</span>
            <p className="text-xl font-bold text-emerald-700">{activeTerms}</p>
          </div>
          <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-2 text-sm">
            <span className="font-medium text-amber-500">Upcoming</span>
            <p className="text-xl font-bold text-amber-700">{upcomingTerms}</p>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2 text-sm">
            <span className="font-medium text-gray-500">Completed</span>
            <p className="text-xl font-bold text-gray-700">{completedTerms}</p>
          </div>
        </div>
        <div className="flex justify-end">
            <Button text="Add term" 
            onClick={()=>{
                setEditTerm(null);
                setOpenModal(true);
            }}/>
        </div>
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {loading ? (
          <div className="flex items-center justify-center py-16 text-gray-400">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-sm">Loading terms...</p>
            </div>
          </div>
        ) : (
          <Table
          columns={columns}
          data={termList}
          onEdit={handleEdit}
          onDelete={(row)=>handleDeleteClick(row._id)}/>
        )}


        {openModal && (
            <AddTermModal
            editData={editTerm}
            onClose={()=>setOpenModal(false)}/>
        )}

        {openDeleteModal && (
            <DeleteModal
            isOpen={openDeleteModal}
            message='Are you sure you want to delete this term?'
            onClose={()=>{
              setOpenDeleteModal(false);
              setDeleteId(null);
            }}
            onConfirm={confirmDelete}/>
        )}
    </div>
  )
}

export default TermManagement
