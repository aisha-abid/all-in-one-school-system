import { createSlice } from "@reduxjs/toolkit";
import { addSubject, deleteSubject, fetchSubjects, fetchSubjectsByTeacher, updateSubject } from "../subjectThunk";


const subjectSlice=createSlice({
    name:"subjects",
    initialState:{
        subjectsByClass:[],
        teacherSubjects:[],
        loading:false,
        error:null,
    },
    reducers:{},
    extraReducers:(builder)=>{
        builder
          
        // Fetch Subjects
        .addCase(fetchSubjects.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(fetchSubjects.fulfilled,(state,action)=>{
            state.loading=false;
            state.subjectsByClass=action.payload;
        })
        .addCase(fetchSubjects.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.error.message;
        })

        // Add Subject 
        .addCase(addSubject.fulfilled,(state,action)=>{
            const newSubject=action.payload;

            const classIndex=state.subjectsByClass.findIndex(
                (cls)=> cls.classId ===newSubject.classId
            );

            if(classIndex !== -1){
                state.subjectsByClass[classIndex].subjects.push(newSubject);
            }
        })
        // Update Subject
        .addCase(updateSubject.fulfilled, (state, action) => {
            const updatedSubject = action.payload;
            const classIndex = state.subjectsByClass.findIndex(
                (cls) => String(cls.classId) === String(updatedSubject.classId)
            );
            if (classIndex === -1) return;

            const subjectIndex = state.subjectsByClass[classIndex].subjects.findIndex(
                (sub) => sub._id === updatedSubject._id
            );
            if (subjectIndex !== -1) {
                state.subjectsByClass[classIndex].subjects[subjectIndex] = updatedSubject;
            }
        })
        // Delete Subject
        .addCase(deleteSubject.fulfilled,(state,action)=>{
            const {subjectId,classId}=action.payload || {};
            if (!subjectId || !classId) return;
            const classIndex=state.subjectsByClass.findIndex(
                (cls)=> cls.classId===classId
            );
            if(classIndex !== -1){
                state.subjectsByClass[classIndex].subjects = state.subjectsByClass[classIndex].subjects.filter(
                    (sub) => sub._id !== subjectId
                )
            }
        })
        // fetchSubjectsByteacher
        .addCase(fetchSubjectsByTeacher.fulfilled,(state,action)=>{
            state.loading=false;
            state.teacherSubjects=action.payload;
        });

    }
});


export default subjectSlice.reducer;
