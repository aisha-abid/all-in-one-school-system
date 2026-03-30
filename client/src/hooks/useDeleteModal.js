import React, { useState } from 'react'

export default function useDeleteModal(onConfirmCallback){
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null); 

  const handleDeleteClick=(id)=>{
    setDeleteId(id);
    setOpenDeleteModal(true);
  }
  const confirmDelete=async()=>{
    if(onConfirmCallback && deleteId){
        try{
          await onConfirmCallback(deleteId)
        }catch(error){
          return
        }
    }
    setOpenDeleteModal(false);
    setDeleteId(null);
  }
  const closeDeleteModal=()=>{
    setOpenDeleteModal(false)
  }
  return {
    openDeleteModal,
    deleteId,
    handleDeleteClick,
    confirmDelete,
    closeDeleteModal,
  }
}
