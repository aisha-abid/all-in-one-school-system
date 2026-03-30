import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

// GET
export const fetchTimeTables = createAsyncThunk(
  "timetable/fetch",
  async ({ className, day }) => {
    const res = await axiosInstance.get("/timetable", {
      params: { className, day }
    });
    return res.data;
  }
);

// ADD
export const createTimeTable = createAsyncThunk(
  "timetable/add",
  async (data, {rejectWithValue}) => {
    try{
     const res = await axiosInstance.post("/timetable", data);
    return res.data;
    }catch(err){
      return rejectWithValue(err.response?.data?.message || err.message);
    }
    
  }
);

// UPDATE
export const editTimeTable = createAsyncThunk(
  "timetable/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/timetable/${id}`, data);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

// DELETE
export const removeTimeTable = createAsyncThunk(
  "timetable/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/timetable/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);
