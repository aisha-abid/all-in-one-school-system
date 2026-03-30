import { createSlice } from "@reduxjs/toolkit";
import {
  fetchTeacherAttendanceByDate,
  fetchTeacherLeaves,
  saveBulkTeacherAttendance,
} from "./teacherAttendanceThunk";

/* helper — populated object ya id dono handle kare */
const getTeacherId = (item) =>
  typeof item?.teacher === "object"
    ? item?.teacher?._id
    : item?.teacher;

const teacherAttendanceSlice = createSlice({
  name: "teacherAttendance",
  initialState: {
    list: [],
    draft: {},
    loading: false,
    saving: false,
    error: null,
  },

  reducers: {
    updateTeacherDraft: (state, action) => {
      const { teacher, status, reason } = action.payload;
      state.draft[teacher] = {
        status,
        reason: reason ?? state.draft[teacher]?.reason ?? "",
      };
    },

    resetTeacherDraft: (state) => {
      state.draft = {};
    },
  },

  extraReducers: (builder) => {
    builder

      /* FETCH */
      .addCase(fetchTeacherAttendanceByDate.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTeacherAttendanceByDate.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      .addCase(fetchTeacherAttendanceByDate.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchTeacherLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })

      .addCase(fetchTeacherLeaves.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      .addCase(fetchTeacherLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      /* SAVE BULK */
      .addCase(saveBulkTeacherAttendance.pending, (state) => {
        state.saving = true;
        state.error = null;
      })

      .addCase(saveBulkTeacherAttendance.fulfilled, (state, action) => {
        const newRecords = action.payload;

        newRecords.forEach((rec) => {
          const recTeacherId = getTeacherId(rec);

          const index = state.list.findIndex(
            (a) =>
              getTeacherId(a) === recTeacherId &&
              a.date === rec.date
          );

          if (index !== -1) {
            state.list[index] = rec;
          } else {
            state.list.push(rec);
          }
        });

        state.saving = false;
        state.draft = {};
      })

      .addCase(saveBulkTeacherAttendance.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload;
      });
  },
});

export const { updateTeacherDraft, resetTeacherDraft } =
  teacherAttendanceSlice.actions;

export default teacherAttendanceSlice.reducer;
