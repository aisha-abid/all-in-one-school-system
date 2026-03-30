import { createSlice } from "@reduxjs/toolkit";
import {
  createSalary,
  fetchSalaries,
  markSalaryPaid,
  updateSalaryStatus,
  updatesalaryDetails,
} from "../salaryThunk";

const salarySlice=createSlice({
    name:"salary",
    initialState:{
        list:[],
        loading:false,
        error:null
    },
    reducers:{},
    extraReducers:builder=>{
     builder
     .addCase(fetchSalaries.pending,state=>{
        state.loading=true;
     })
     .addCase(fetchSalaries.fulfilled,(state,action)=>{
        state.loading=false;
        state.list=action.payload;
     })
     .addCase(fetchSalaries.rejected,(state,action)=>{
        state.loading=false;
        state.error=action.error.message;
     })
     .addCase(createSalary.fulfilled,(state,action)=>{
        state.list.unshift(action.payload);
     })
     .addCase(updateSalaryStatus.fulfilled,(state,action)=>{
        const index=state.list.findIndex(i=>i._id ===action.payload._id);
        if(index !== -1) state.list[index]=action.payload;
     })
     .addCase(updatesalaryDetails.fulfilled,(state,action)=>{
        const index=state.list.findIndex(i=>i._id === action.payload._id);
        if(index !== -1) state.list[index]=action.payload;
     })
     .addCase(markSalaryPaid.fulfilled,(state,action)=>{
        const index=state.list.findIndex(i=>i._id === action.payload._id);
        if(index !== -1) state.list[index]=action.payload;
     })
    }
})
export default salarySlice.reducer;
