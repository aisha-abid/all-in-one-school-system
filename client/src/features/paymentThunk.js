// features/payments/paymentThunk.js
import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";


// ================= CLASS FEE =================
// get class fee
export const fetchClassFee = createAsyncThunk(
  "payments/fetchClassFee",
  async (classId, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get(`/class-fee/${classId}`);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch class fee");
    }
  }
);
// set / update class fee
export const saveClassFee = createAsyncThunk(
  "payments/saveClassFee",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/class-fee", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to save class fee");
    }
  }
);


// ================= STUDENT FEE =================

// get student fee by class + month
export const fetchStudentFees = createAsyncThunk(
  "payments/fetchStudentFees",
  async ({ classId, month, year }, { rejectWithValue }) => {
    try {
      let url="";

      if(classId){
        url=`/student-fee/class/${classId}?month=${month}&year=${year}`;
      }else{
        url=`/student-fee?month=${month}&year=${year}`
      }
      const res = await axiosInstance.get(url);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to fetch fees");
    }
  }
);


// add payment
export const createStudentFee = createAsyncThunk(
  "payments/createStudentFee",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/student-fee", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to create fee");
    }
  }
);


// update payment
export const updateStudentFee = createAsyncThunk(
  "payments/updateStudentFee",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/student-fee/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || "Failed to update fee");
    }
  }
);
