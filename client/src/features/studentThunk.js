import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

export const addStudent = createAsyncThunk(
  "students/add",
  async (studentData, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        "http://localhost:5000/api/students/add",
        studentData
      );

      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data?.error || error.message);
    }
  }
);

/* =========================
   ✏️ UPDATE STUDENT
========================= */
export const updateStudent = createAsyncThunk(
  "students/update",
  async ({ id, payload }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(
        `http://localhost:5000/api/students/update/${id}`,
        payload
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data?.error || error.message);
    }
  }
);

/* =========================
   ❌ DELETE STUDENT
========================= */
export const deleteStudent = createAsyncThunk(
  "students/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(
        `http://localhost:5000/api/students/delete/${id}`
      );
      return id;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data?.error || error.message);
    }
  }
);

export const promoteStudentsByClass = createAsyncThunk(
  "students/promoteByClass",
  async (payload, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        "http://localhost:5000/api/students/promote-class",
        payload
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data?.error || error.message);
    }
  }
);

/* =========================
   📥 FETCH STUDENTS (POPULATED)
========================= */
export const fetchStudents = createAsyncThunk(
  "students/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(
        "http://localhost:5000/api/students/all"
      );
      return res.data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.response?.data?.error || error.message);
    }
  }
);
