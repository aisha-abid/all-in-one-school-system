// features/payments/ClassFeeSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { fetchClassFee, saveClassFee } from "../paymentThunk";

const classFeeSlice = createSlice({
  name: "classFee",
  initialState: {
    current: null,
    loading: false,
    error: null,
  },
  reducers: {},

  extraReducers: (builder) => {
    builder

      // fetch
      .addCase(fetchClassFee.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchClassFee.fulfilled, (state, action) => {
        state.loading = false;
        state.current = action.payload;
      })
      .addCase(fetchClassFee.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // save
      .addCase(saveClassFee.fulfilled, (state, action) => {
        state.current = action.payload;
      });
  },
});

export default classFeeSlice.reducer;
