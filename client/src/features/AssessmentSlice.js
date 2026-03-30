import { createSlice } from "@reduxjs/toolkit";
import {
  fetchAssessments,
  createAssessment,
  updateAssessment,
  deleteAssessment,
  fetchAllAssessments,
  saveStudentMarks
} from "./assessmentThunk";

const assessmentSlice = createSlice({
  name: "assessments",
  initialState: {
    list: [],
    loading: false,
    error:null
  },
  extraReducers: builder => {
    builder
      .addCase(fetchAssessments.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAssessments.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
       .addCase(fetchAllAssessments.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchAllAssessments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      })
      .addCase(createAssessment.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })
      .addCase(updateAssessment.fulfilled, (state, action) => {
        const index = state.list.findIndex(a => a._id === action.payload._id);
        if (index !== -1) state.list[index] = action.payload;
      })
      .addCase(deleteAssessment.fulfilled, (state, action) => {
        state.list = state.list.filter(a => a._id !== action.payload);
      })
      // ✅ saveStudentMarks cases
      .addCase(saveStudentMarks.pending, (state) => {
        state.loading = true;
      })
      .addCase(saveStudentMarks.fulfilled, (state, action) => {
        state.loading = false;
        // Optionally update local state if needed
        console.log("Marks saved successfully:", action.payload);
      })
      .addCase(saveStudentMarks.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
        console.error("Failed to save marks:", action.error.message);
      })
     

  }
});

export default assessmentSlice.reducer;
