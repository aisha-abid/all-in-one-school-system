import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

export const fetchSubjects=createAsyncThunk(
    "subjects/fetch",
    async()=>{
        const res=await axiosInstance.get("http://localhost:5000/api/subjects");
        return res.data;
    }
);
export const addSubject=createAsyncThunk(
    "subjects/addSubject",
    async(subject)=>{
        const res=await axiosInstance.post(
            "http://localhost:5000/api/subjects",
        subject
        );
        return res.data;
    }
);

export const updateSubject=createAsyncThunk(
    "subjects/updateSubject",
    async(data)=>{
        const res=await axiosInstance.put(
            `http://localhost:5000/api/subjects/${data.subjectId}`,
            data
        );
        return res.data;
    }
);

export const deleteSubject=createAsyncThunk(
    "subjects/delete",
    async(arg)=>{
        const subjectId = typeof arg === "string" ? arg : arg?.subjectId;
        const classId = typeof arg === "string" ? undefined : arg?.classId;
        await axiosInstance.delete(`http://localhost:5000/api/subjects/${subjectId}`);
        return { subjectId, classId };
    }
)

export const fetchSubjectsByTeacher=createAsyncThunk(
    "subjects/fetchByTeacher",
    async(teacherId,{rejectWithValue})=>{
        try{
            const res=await axiosInstance.get(`/subjects/teacher/${teacherId}`);
            return res.data;
        }catch(err){
            return rejectWithValue(err.response?.data || "Error fetching Subjects");
        }
    }
)
