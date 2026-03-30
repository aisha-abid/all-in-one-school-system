import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";
import { setClasses,addClassSuccess,updateClassSuccess,deleteClassSuccess, } from "./academics/Class";

// Get all Classes
export const fetchClasses=()=> async(dispatch)=>{
    try{
        const res=await axiosInstance.get("/classes");
        dispatch(setClasses(res.data));
        return res.data;
    }catch(error){
        console.error("Fetch classes error:",error);
        throw error;
    }
};

// Add Class
export const createClass=(classData)=>async(dispatch)=>{
    try{
        const res=await axiosInstance.post("/classes",classData);
        dispatch(addClassSuccess(res.data));
        return res.data;
    }catch(error){
        throw new Error(error.response?.data?.message || error.response?.data?.error || "Failed to create class");
    }
};

// Update Class
export const updateClass=(classData)=>async(dispatch)=>{
    try{
        const res=await axiosInstance.put(`/classes/${classData._id}`,classData);
        dispatch(updateClassSuccess(res.data));
        return res.data;
    }catch(error){
        throw new Error(error.response?.data?.message || error.response?.data?.error || "Failed to update class");
    }
};

// Delete Class
export const deleteClass=(id)=>async(dispatch)=>{
    try{
        await axiosInstance.delete(`/classes/${id}`);
        dispatch(deleteClassSuccess(id));
        return id;
    }catch(error){
        throw new Error(error.response?.data?.message || error.response?.data?.error || "Failed to delete class");
    }
};

// Assign Class Incharge 
export const assignClassIncharge=createAsyncThunk(
    "classes/assignIncharge",
    async({classId,teacherId}, { rejectWithValue })=> {
        try {
            const res=await axiosInstance.post(`/classes/assign-incharge`,{
                teacherId,
                classId,
            });
            return res.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.response?.data?.error || "Failed to assign incharge");
        }
    }
)
