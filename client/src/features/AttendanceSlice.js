import { createSlice } from "@reduxjs/toolkit";
import {
  fetchAttendanceByDate,
  fetchStudentLeaves,
  markAttendance,
  saveBulkAttendance,
} from "./attendanceThunk";

const getStudentId = (attendanceItem) =>
  typeof attendanceItem?.student === "object"
    ? attendanceItem?.student?._id
    : attendanceItem?.student;

const attendanceSlice = createSlice({
  name: "attendance",
  initialState: {
    list: [],
    draft: {},
    loading: false,
    saving: false,
  },
  reducers: {
    updateDraftAttendance: (state, action) => {
      if (!state.draft) state.draft = {};
      const { student, status,reason } = action.payload;
      state.draft[student] ={
       status,
       reason: reason ?? state.draft[student]?.reason ?? ""
      }
    },
    resetDraft: (state) => {
      state.draft = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendanceByDate.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAttendanceByDate.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchAttendanceByDate.rejected, (state) => {
        state.loading = false;
      })
      .addCase(fetchStudentLeaves.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStudentLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchStudentLeaves.rejected, (state) => {
        state.loading = false;
      })
      .addCase(saveBulkAttendance.pending, (state) => {
        state.saving = true;
      })
      .addCase(markAttendance.fulfilled, (state, action) => {
        const { student, date, status } = action.payload;
        const studentId = typeof student === "object" ? student?._id : student;
        const index = state.list.findIndex(
          (a) => getStudentId(a) === studentId && a.date === date
        );

        if (index !== -1) {
          state.list[index].status = status;
        } else {
          state.list.push(action.payload);
        }
      })
      .addCase(saveBulkAttendance.fulfilled, (state, action) => {
        const newRecords = action.payload;

        newRecords.forEach((rec) => {
          const recStudentId = getStudentId(rec);
          const index = state.list.findIndex(
            (a) => getStudentId(a) === recStudentId && a.date === rec.date
          );

          if (index !== -1) {
            state.list[index] = rec;
          } else {
            state.list.push(rec);
          }
        });

        state.draft = {};
        state.saving = false;
      })
      .addCase(saveBulkAttendance.rejected, (state) => {
        state.saving = false;
      });
  },
});

export const { updateDraftAttendance, resetDraft } = attendanceSlice.actions;
export default attendanceSlice.reducer;
