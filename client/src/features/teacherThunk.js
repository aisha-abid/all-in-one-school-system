import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";


// Add Teacher
export const addTeacher = createAsyncThunk(
  "teachers/add",
  async (teacherData, { rejectWithValue }) => {
    try {
      console.log("🟢 THUNK RECEIVED PAYLOAD:", teacherData);

      const res = await axiosInstance.post(
        "http://localhost:5000/api/teachers/add",
        teacherData
      );

      console.log("🟢 BACKEND RESPONSE:", res.data);

      return res.data;
    } catch (error) {
      console.error("🔴 THUNK ERROR:", error.response?.data || error.message);
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


//UPDATE TEACHER

export const updateTeacher = createAsyncThunk(
  "teachers/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(
        `http://localhost:5000/api/teachers/update/${id}`,
        payload
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

/* =========================
   ❌ DELETE TEACHER
========================= */
export const deleteTeacher = createAsyncThunk(
  "teachers/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(
        `http://localhost:5000/api/teachers/delete/${id}`
      );
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);

/* =========================
   📥 FETCH TEACHERS (POPULATED)
========================= */
export const fetchTeachers = createAsyncThunk(
  "teachers/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        "http://localhost:5000/api/teachers/all"
      );
      console.log("🟢 FETCH TEACHERS RESPONSE:", res.data);
      return res.data; // 👈 yahan populated class aayegi
    } catch (error) {
      return rejectWithValue(error.response?.data || error.message);
    }
  }
);


// Get Teacher By Id
export const getTeacherById=createAsyncThunk(
  "teachers/getById",
  async (id)=>{
    const res=await axiosInstance.get(`/teachers/${id}`);
    return res.data;
  }
)

// teacherThunk.js
export const assignTeacherIncharge = createAsyncThunk(
  "teachers/assignIncharge",
  async ({ teacherId, classId }) => {
    const res = await axiosInstance.put("/teachers/assign-incharge", {
      teacherId,
      classId,
    });
    return res.data;
  }
);
