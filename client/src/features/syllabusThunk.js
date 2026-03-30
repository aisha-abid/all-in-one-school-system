import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";

export const fetchSyllabus=createAsyncThunk(
    "/syllabus/fetch",
    async()=>{
        const res=await axiosInstance.get("/syllabus");
        return res.data;
    }
);

export const addSyllabus=createAsyncThunk(
    "syllabus/add",
    async(data,{ rejectWithValue })=>{
        try {
            const res=await axiosInstance.post("/syllabus",data);
            return res.data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
);

export const deleteSyllabus=createAsyncThunk(
    "syllabus/delete",
    async(classId) =>{
        await axiosInstance.delete(`/syllabus/${classId}`);
        return classId;
    }
)
export const addChapter = createAsyncThunk(
  "syllabus/addChapter",
  async ({ syllabusId, subjectId, title }, { rejectWithValue }) => {
    try {
      const res = await axiosInstance.post(
        "/syllabus/chapter",
        { syllabusId, subjectId, title }
      );
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteChapter=createAsyncThunk(
    "syllabus/deleteChpter",
    async ({syllabusId, subjectId, chapterId})=>{
        const res=await axiosInstance.delete(
            `/syllabus/${syllabusId}/chapters/${chapterId}`,
            { params: { subjectId } }
        );
        return res.data;
    }
);

export const addTopic=createAsyncThunk(
    "syllabus/addTopic",
    async ({ syllabusId, subjectId, chapterId, topicName }) =>{
        const res=await axiosInstance.post(
            "/syllabus/topic",
            { syllabusId, subjectId, chapterId, topicName }
        );
        return res.data;
    }
)

export const deleteTopic=createAsyncThunk(
    "syllabus/deleteTopic",
    async ({syllabusId,subjectId,chapterId,topicId})=>{
        const res=await axiosInstance.delete(
            `/syllabus/${syllabusId}/chapters/${chapterId}/topics/${topicId}`,
            { params: { subjectId } }
        )
        return res.data;
    }
)
