import { createSlice } from "@reduxjs/toolkit";
import { fetchSyllabus,addSyllabus,deleteSyllabus,addChapter, addTopic, deleteChapter, deleteTopic } from "../syllabusThunk";

const SyllabusSlice=createSlice({
 name:"syllabus",
 initialState:{
    list:[],
    loading:false,
 },
 reducers:{},

 extraReducers:(builder)=>{
    builder
    .addCase(fetchSyllabus.fulfilled,(state,action)=>{
        state.loading=false
        state.list=action.payload;
    })
    .addCase(addSyllabus.fulfilled,(state,action)=>{
        const updated=action.payload;

        const index=state.list.findIndex(
        (s)=> s._id === updated._id
        );
        if(index !== -1){
            state.list[index]=updated
        }else{

            state.list.push(updated);
        }
    })
    .addCase(deleteSyllabus.fulfilled,(state,action)=>{
        const deletedClassId = action.payload;
        state.list = state.list.filter(
            s => s._id !== deletedClassId && s.classId?._id !== deletedClassId && s.classId !== deletedClassId
        )
    })
    .addCase(addChapter.fulfilled,(state,action)=>{
        const updatedSyllabus=action.payload;
        const index=state.list.findIndex(
            s => s._id === updatedSyllabus._id
    );
    if(index !== -1){
        state.list[index]=updatedSyllabus
    }
    })
    .addCase(addTopic.fulfilled,(state,action)=>{
        const updatedSyllabus=action.payload;

        const index=state.list.findIndex(
            s=> s._id === updatedSyllabus._id
        );
        if(index !== -1){
            state.list[index]=updatedSyllabus
        }
    })
    .addCase(deleteChapter.fulfilled,(state,action)=>{
        const updatedSyllabus=action.payload;
        const index=state.list.findIndex(
            s => s._id === updatedSyllabus._id
        )
        if(index !== -1){
            state.list[index]=updatedSyllabus
        }
    })
    .addCase(deleteTopic.fulfilled,(state,action)=>{
        const updatedSyllabus=action.payload;
        const index=state.list.findIndex(
            s=> s._id === updatedSyllabus._id
        );
        if(index!==-1){
            state.list[index]=updatedSyllabus;
        }
    })
 }
})
export default SyllabusSlice.reducer
