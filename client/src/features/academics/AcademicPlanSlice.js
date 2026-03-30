import { createSlice } from "@reduxjs/toolkit";
import { addPlan, deletePlan, fetchPlans, updatePlan } from "../academicThunk";

const academicPlanSlice=createSlice({
    name:"academicPlan",
    initialState:{
        plans:[],
        loading:false,
    },
    reducers:{},
    extraReducers:(builder) => {
        builder 
        .addCase(fetchPlans.fulfilled, (state,action)=>{
            state.plans=action.payload;
        })
        .addCase(addPlan.fulfilled,(state,action)=>{
            state.plans.push(action.payload);
        })
        .addCase(deletePlan.fulfilled,(state,action)=>{
            state.plans = state.plans.filter(
                (p) => p._id !== action.payload
            )
        })
        .addCase(updatePlan.fulfilled, (state, action) => {
    const index = state.plans.findIndex(p => p._id === action.payload._id);
    if (index !== -1) {
        state.plans[index] = action.payload;
    }
})
    }
})
export default academicPlanSlice.reducer;