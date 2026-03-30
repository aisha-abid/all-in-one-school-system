import { createSlice } from "@reduxjs/toolkit";
import {
  addTeacher,
  updateTeacher,
  deleteTeacher,
  fetchTeachers,
  getTeacherById,
  assignTeacherIncharge,
} from "../teacherThunk";

const teacherSlice = createSlice({
  name: "teachers",
  initialState: {
    list: [],
    editingTeacher: null,
    selectedTeacher: null,
    loading: false,
    error: null,
  },
  reducers: {
    setEditingTeacher(state, action) {
      state.editingTeacher = action.payload;
    },
    clearEditingTeacher(state) {
      state.editingTeacher = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeachers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeachers.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchTeachers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to fetch teachers";
      })
      .addCase(addTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addTeacher.fulfilled, (state, action) => {
        state.loading = false;
        state.list.push(action.payload);
      })
      .addCase(addTeacher.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to add teacher";
      })
      .addCase(updateTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateTeacher.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.list.findIndex((teacher) => teacher._id === action.payload._id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
        if (state.selectedTeacher?._id === action.payload._id) {
          state.selectedTeacher = action.payload;
        }
      })
      .addCase(updateTeacher.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to update teacher";
      })
      .addCase(deleteTeacher.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTeacher.fulfilled, (state, action) => {
        state.loading = false;
        state.list = state.list.filter((teacher) => teacher._id !== action.payload);
        if (state.selectedTeacher?._id === action.payload) {
          state.selectedTeacher = null;
        }
      })
      .addCase(deleteTeacher.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to delete teacher";
      })
      .addCase(getTeacherById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTeacherById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedTeacher = action.payload;
      })
      .addCase(getTeacherById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to load teacher";
      })
      .addCase(assignTeacherIncharge.fulfilled, (state, action) => {
        const index = state.list.findIndex((teacher) => teacher._id === action.payload._id);
        if (index !== -1) {
          state.list[index] = action.payload;
        }
        if (state.selectedTeacher?._id === action.payload._id) {
          state.selectedTeacher = action.payload;
        }
      });
  },
});

export const { setEditingTeacher, clearEditingTeacher } = teacherSlice.actions;

export default teacherSlice.reducer;
