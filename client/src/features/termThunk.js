import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

/* ================= FETCH TERMS ================= */
export const fetchTerms = createAsyncThunk(
  "term/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.get("/terms");
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch terms"
      );
    }
  }
);

/* ================= CREATE TERM ================= */
export const createTerm = createAsyncThunk(
  "term/create",
  async (data, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post("/terms", data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create term"
      );
    }
  }
);

/* ================= UPDATE TERM ================= */
export const updateTerm = createAsyncThunk(
  "term/update",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.put(`/terms/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update term"
      );
    }
  }
);

/* ================= DELETE TERM ================= */
export const removeTerm = createAsyncThunk(
  "term/delete",
  async (id, { rejectWithValue }) => {
    try {
      await axiosInstance.delete(`/terms/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete term"
      );
    }
  }
);
