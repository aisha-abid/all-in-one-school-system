import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";
import { toast } from "react-toastify";


export const markTeacherAttendance=createAsyncThunk(
"teacher-attendance/mark",
async(data,{rejectWithValue})=>{
    console.log("Thunk data sent",data);
    try{
        const res=await axiosInstance.post("/teacher-attendance/mark",data);
        console.log("AAPI reponse",res.data);
        return res.data;
    }catch(err){
        console.log("API response error",err.response?.data);
        return rejectWithValue(err.response.data.message)
    }
}
)

/* FETCH BY DATE */
export const fetchTeacherAttendanceByDate = createAsyncThunk(
  "teacherAttendance/date",
  async ({ date }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        `/teacher-attendance/date?date=${date}`
      );
      return res.data;
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to fetch attendance";
      return rejectWithValue(message);
    }
  }
);

/* SAVE BULK */
export const saveBulkTeacherAttendance = createAsyncThunk(
  "teacherAttendance/bulk",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        "/teacher-attendance/bulk",
        data
      );

      toast.success("Teacher attendance saved successfully");
      return res.data;

    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to save attendance";

      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

export const fetchTeacherLeaves = createAsyncThunk(
  "teacherAttendance/fetchLeaves",
  async ({ date } = {}, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get("/teacher-attendance/leaves", {
        params: { date },
      });

      return res.data;
    } catch (err) {
      const message =
        err.response?.data?.message || "Failed to fetch teacher leaves";

      return rejectWithValue(message);
    }
  }
);
