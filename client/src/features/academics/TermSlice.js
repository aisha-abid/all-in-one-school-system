import { createSlice } from "@reduxjs/toolkit";
import { createTerm, fetchTerms, removeTerm, updateTerm } from "../termThunk";

const termSlice=createSlice({
    name:"term",
    initialState:{
        list:[],
        loading:false,
        error:null,
    },
    extraReducers:(builder)=>{
        builder
        .addCase(fetchTerms.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(fetchTerms.fulfilled,(state,action)=>{
            state.loading=false;
            state.list=action.payload;
        })
        .addCase(fetchTerms.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload || action.error?.message || "Failed to fetch terms";
        })
        .addCase(createTerm.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(createTerm.fulfilled,(state,action)=>{
         state.loading=false;
         state.list.push(action.payload);
        })
        .addCase(createTerm.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload || action.error?.message || "Failed to create term";
        })
        .addCase(removeTerm.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(removeTerm.fulfilled,(state,action)=>{
            state.loading=false;
            state.list=state.list.filter(t=> t._id !== action.payload);
        })
        .addCase(removeTerm.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload || action.error?.message || "Failed to delete term";
        })
        .addCase(updateTerm.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(updateTerm.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.list.findIndex(
          t => t._id === action.payload._id
        );
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })
      .addCase(updateTerm.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || action.error?.message || "Failed to update term";
      });
    }
})
export default termSlice.reducer;
