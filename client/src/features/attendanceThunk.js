import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";

/* MARK */
export const markAttendance = createAsyncThunk(
  "attendance/mark",
  async (data, { rejectWithValue }) => {
    console.log("THUNK DATA SENT 👉", data);
    try {
      const res = await axiosInstance.post("/attendance/mark", data);
      console.log("API RESPONSE 👉", res.data);
      return res.data;
    } catch (err) {
        console.log("API ERROR ❌", err.response?.data);
      return rejectWithValue(err.response.data.message);
    }
  }
);


export const saveBulkAttendance=createAsyncThunk(
  "attendance/bulkSave",
  async (data,{rejectWithValue})=>{
    try{
     const res=await axiosInstance.post("/attendance/bulk",data);
  toast.success("Attendance saved successfully")
  return res.data;
    }catch(err){
      toast.error(err.response?.data?.message || "Failed to save attendance");
      return rejectWithValue(err.response?.data);
    }
  
  }
)
/* FETCH BY DATE */
export const fetchAttendanceByDate = createAsyncThunk(
  "attendance/date",
  async ({ date, classId }, { rejectWithValue }) => {
    try {
      const params = new URLSearchParams({ date });
      if (classId) {
        params.append("classId", classId);
      }
      const res = await axiosInstance.get(`/attendance/by-date?${params.toString()}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch attendance");
    }
  }
);

// Fetch Leaves
export const fetchStudentLeaves = createAsyncThunk(
  "attendance/fetchStudentLeaves",
  async ({ classId, date }) => {

    const res = await axiosInstance.get("/attendance/student-leaves", {
      params: { classId, date }
    });
    return res.data;
  }
);
