import { createSlice } from "@reduxjs/toolkit";
import { addStudent, deleteStudent, fetchStudents, promoteStudentsByClass, updateStudent } from "../studentThunk";
import { saveStudentMarks } from "../assessmentThunk";

export const studentSlice=createSlice(
    {
        name:"students",
        initialState:{
            list:[],
            editingStudent:null,
            loading:false,
            error:null
        },
        reducers:{
            setEditingStudent(state,action){
                state.editingStudent=action.payload;
            },
         
            clearEditingStudent(state){
                state.editingStudent=null;
            }
   
        },
        extraReducers:(builder)=>{
            builder
            .addCase(fetchStudents.pending, (state) => {
              state.loading = true;
              state.error = null;
            })
             .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
            .addCase(fetchStudents.rejected, (state, action) => {
              state.loading = false;
              state.error = action.payload;
            })
            // Add
            .addCase(addStudent.pending,(state)=>{
                state.loading=true;
                state.error=null;
            })
            .addCase(addStudent.fulfilled,(state, action)=>{
                state.loading=false;
                state.list.push(action.payload);
            })
            .addCase(addStudent.rejected,(state, action)=>{
                state.loading=false;
                state.error=action.payload;
            })
            // Update
            .addCase(updateStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(updateStudent.fulfilled, (state,action)=>{
                state.loading = false;
                const index=state.list.findIndex(
                    s=> s._id === action.payload._id
                );
                if(index !== -1){
                    state.list[index]=action.payload;
                }
            })
            .addCase(updateStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            // Delete 
            .addCase(deleteStudent.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(deleteStudent.fulfilled, (state,action)=>{
                state.loading = false;
                state.list = state.list.filter(
                    s=> s._id !== action.payload
                )
            })
            .addCase(deleteStudent.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(promoteStudentsByClass.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(promoteStudentsByClass.fulfilled, (state) => {
                state.loading = false;
            })
            .addCase(promoteStudentsByClass.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            .addCase(saveStudentMarks.fulfilled, (state, action) => {
                const updatedStudent = action.payload?.student;
                if (!updatedStudent?._id) return;

                const index = state.list.findIndex(
                    s => String(s._id) === String(updatedStudent._id)
                );

                if (index !== -1) {
                    state.list[index] = {
                        ...state.list[index],
                        marks: updatedStudent.marks,
                    };
                }
            })
           
        }
    });
export const {setEditingStudent,clearEditingStudent,}=studentSlice.actions;
export default studentSlice.reducer;
