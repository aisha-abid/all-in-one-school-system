import { createSlice } from "@reduxjs/toolkit";
import { createTimeTable, editTimeTable, fetchTimeTables, removeTimeTable } from "../timeTableThunk";

export const timeTableSlice=createSlice({
    name:"timeTable",
    initialState:{
        list:[],
        error:null
    },
    reducers:{
      clearError:(state)=>{
        state.error=null;
      },
      setError:(state,action) =>{
        state.error=action.payload
      }
    },
     extraReducers: (builder) => {
    builder
      .addCase(fetchTimeTables.fulfilled, (state, action) => {
        state.list = action.payload;
        state.error = null;
      })
      .addCase(createTimeTable.fulfilled, (state, action) => {
        state.list.push(action.payload);
        state.error = null;
      })
      .addCase(createTimeTable.rejected, (state, action) => {
      state.error = action.payload;
      })
      .addCase(editTimeTable.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          t => t._id === action.payload._id
        );
        if (index !== -1) state.list[index] = action.payload;
        state.error = null;
      })
      .addCase(editTimeTable.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(removeTimeTable.fulfilled, (state, action) => {
        state.list = state.list.filter(t => t._id !== action.payload);
        state.error = null;
      })
      .addCase(removeTimeTable.rejected, (state, action) => {
        state.error = action.payload;
      });
  }
});
export const {clearError,setError}=timeTableSlice.actions;
export default timeTableSlice.reducer;
