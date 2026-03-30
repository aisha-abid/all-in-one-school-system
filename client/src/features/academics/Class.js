import { createSlice } from "@reduxjs/toolkit";
import { assignClassIncharge } from "../classThunks";
const ClassSubjectSlice=createSlice(
    {
      name:"classes",
      initialState:{
       classes:[],
       editingClass:null,
       loading:false,
      },
      reducers:{
       setClasses(state,action){
        state.classes=action.payload; //Get /api/classes
       },

       addClassSuccess(state,action){
        state.classes.push(action.payload); //POST response
       },

       updateClassSuccess(state,action){
        const index=state.classes.findIndex(
          cls => cls._id === action.payload._id
        );
        if(index !== -1){
          state.classes[index]=action.payload;
        }
       },

       deleteClassSuccess(state,action){
        state.classes=state.classes.filter(
          cls => cls._id !== action.payload
        );
       },
       setEditingClass(state,action){
        state.editingClass=action.payload;
       },
       clearEditingClass(state){
        state.editingClass=null;
       },
    },
    extraReducers:(builder)=>{
      builder.addCase(assignClassIncharge.fulfilled,(state,action)=>{
        const index=state.classes.findIndex(
          cls => cls._id === action.payload._id
        )
        if(index !== -1){
          state.classes[index]=action.payload;
        }
      })
    }
  }
);
export const {setClasses,addClassSuccess,updateClassSuccess,deleteClassSuccess,setEditingClass,clearEditingClass}=ClassSubjectSlice.actions;
export default ClassSubjectSlice.reducer;