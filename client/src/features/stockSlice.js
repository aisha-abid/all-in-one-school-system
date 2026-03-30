import { createSlice } from "@reduxjs/toolkit";
import {
    fetchStock,
    addStockThunk,
    fetchPurchases,
    addPurchaseThunk,
    updateStockThunk,
    deleteStockThunk,
    updatePurchaseThunk,
    deletePurchaseThunk,
} from "./stockThunk";

const initialState = {
    stock: [],
    purchases: [],
    loading: false,
    error: null
};

const stockSlice = createSlice({
    name: "stock",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStock.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStock.fulfilled, (state, action) => {
                state.loading = false;
                state.stock = action.payload;
            })
            .addCase(fetchStock.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addStockThunk.fulfilled, (state, action) => {
                state.stock.push(action.payload);
            })
            .addCase(addStockThunk.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(updateStockThunk.fulfilled, (state, action) => {
                const index = state.stock.findIndex((item) => item._id === action.payload._id);
                if (index !== -1) state.stock[index] = action.payload;
            })
            .addCase(updateStockThunk.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(deleteStockThunk.fulfilled, (state, action) => {
                state.stock = state.stock.filter((item) => item._id !== action.payload);
            })
            .addCase(deleteStockThunk.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(fetchPurchases.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPurchases.fulfilled, (state, action) => {
                state.loading = false;
                state.purchases = action.payload;
            })
            .addCase(fetchPurchases.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(addPurchaseThunk.fulfilled, (state, action) => {
                state.purchases.push(action.payload);
            })
            .addCase(addPurchaseThunk.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(updatePurchaseThunk.fulfilled, (state, action) => {
                const index = state.purchases.findIndex((p) => p._id === action.payload._id);
                if (index !== -1) state.purchases[index] = action.payload;
            })
            .addCase(updatePurchaseThunk.rejected, (state, action) => {
                state.error = action.payload;
            })
            .addCase(deletePurchaseThunk.fulfilled, (state, action) => {
                state.purchases = state.purchases.filter((p) => p._id !== action.payload);
            })
            .addCase(deletePurchaseThunk.rejected, (state, action) => {
                state.error = action.payload;
            });
    }
});

export default stockSlice.reducer;
