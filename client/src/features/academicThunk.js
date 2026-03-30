import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

export const fetchPlans = createAsyncThunk(
  "academic/fetchPlans",
  async () => {
    const res = await axiosInstance.get("/academic");
    return res.data;
  }
);

export const addPlan = createAsyncThunk(
  "academic/addPlan",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/academic", data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deletePlan = createAsyncThunk(
  "academic/deletePlan",
  async (id) => {
    await axiosInstance.delete(`/academic/${id}`);
    return id;
  }
);

export const updatePlan = createAsyncThunk(
    "academic/updatePlan",
    async ({ id, ...planData }, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.put(`/academic/plan/${id}`, planData);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);
