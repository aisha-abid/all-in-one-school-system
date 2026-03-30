import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

const getApiError = (err) => err?.response?.data?.message || err?.message || "Request failed";

export const fetchStock = createAsyncThunk(
    "stock/fetchStock",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.get("/stock/stock");
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const updateStockThunk = createAsyncThunk(
    "stock/updateStock",
    async ({ id, ...stockData }, { rejectWithValue }) => {
        if (!id) return rejectWithValue("Stock id is required");
        try {
            const res = await axiosInstance.put(`/stock/stock/${id}`, stockData);
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const deleteStockThunk = createAsyncThunk(
    "stock/deleteStock",
    async (id, { rejectWithValue }) => {
        if (!id) return rejectWithValue("Stock id is required");
        try {
            await axiosInstance.delete(`/stock/stock/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const addStockThunk = createAsyncThunk(
    "stock/addStock",
    async (stockData, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.post("/stock/stock", stockData);
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const fetchPurchases = createAsyncThunk(
    "stock/fetchPurchases",
    async (classId, { rejectWithValue }) => {
        try {
            const url = classId
                ? `/stock/purchases?classId=${encodeURIComponent(classId)}`
                : "/stock/purchases";
            const res = await axiosInstance.get(url);
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const addPurchaseThunk = createAsyncThunk(
    "stock/addPurchase",
    async (purchaseData, { rejectWithValue }) => {
        try {
            const res = await axiosInstance.post("/stock/purchase", purchaseData);
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const updatePurchaseThunk = createAsyncThunk(
    "stock/updatePurchase",
    async ({ id, ...purchaseData }, { rejectWithValue }) => {
        if (!id) return rejectWithValue("Purchase id is required");
        try {
            const res = await axiosInstance.put(`/stock/purchase/${id}`, purchaseData);
            return res.data;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);

export const deletePurchaseThunk = createAsyncThunk(
    "stock/deletePurchase",
    async (id, { rejectWithValue }) => {
        if (!id) return rejectWithValue("Purchase id is required");
        try {
            await axiosInstance.delete(`/stock/purchase/${id}`);
            return id;
        } catch (err) {
            return rejectWithValue(getApiError(err));
        }
    }
);
