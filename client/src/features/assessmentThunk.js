import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";


// Add this new thunk
export const fetchAllAssessments=createAsyncThunk(
  "assessments/fetchAll",
  async()=>{
    const res=await axiosInstance.get("/assessments");
    return res.data;
  }
)


// keep existing thunk
export const fetchAssessments = createAsyncThunk(
  "assessments/fetch",
  async ({ classId, type, month, term }) => {
    const res = await axiosInstance.get(
      `/assessments/class/${classId}?type=${type || ""}&month=${month || ""}&term=${term || ""}`
    );
    return res.data;
  }
);

export const createAssessment = createAsyncThunk(
  "assessments/create",
  async (data) => {
    const res = await axiosInstance.post("/assessments", data);
    return res.data;
  }
);

export const updateAssessment = createAsyncThunk(
  "assessments/update",
  async ({ id, data }) => {
    const res = await axiosInstance.put(`/assessments/${id}`, data);
    return res.data;
  }
);

export const deleteAssessment = createAsyncThunk(
  "assessments/delete",
  async (id) => {
    await axiosInstance.delete(`/assessments/${id}`);
    return id;
  }
);
export const saveStudentMarks = createAsyncThunk(
  "assessments/marks",
  async ({ studentId, assessmentId, marks }) => {
    const res = await axiosInstance.post("/assessments/marks", {
      studentId,
      assessmentId,
      marks
    });
    return res.data;
  }
);
