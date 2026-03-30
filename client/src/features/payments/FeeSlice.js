// features/payments/StudentFeeSlice.js
import { createSlice } from "@reduxjs/toolkit";
import {
  fetchStudentFees,
  createStudentFee,
  updateStudentFee,
} from "../paymentThunk";

const studentFeeSlice = createSlice({
  name: "studentFee",
  initialState: {
    list: [],
    loading: false,
    error: null,
  },

  reducers: {},

  extraReducers: (builder) => {
    builder

      // fetch
      .addCase(fetchStudentFees.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStudentFees.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload || [];
      })
      .addCase(fetchStudentFees.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // create
      .addCase(createStudentFee.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })

      // update
      .addCase(updateStudentFee.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (f) => f._id === action.payload._id
        );
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      });
  },
});

export default studentFeeSlice.reducer;
