import { createSlice } from "@reduxjs/toolkit";

const initialState={
    results:[]
};

const resultSlice=createSlice({
    name:"result",
    initialState,
    reducers:{
        addResult(state,action){
            state.results.push({
                ...action.payload,
                id:Date.now()
            });
        },
        updateResult(state,action){
            const index=state.results.findIndex(
                r=> r.id === action.payload.id
            );
            if(index !==-1){
                state.results[index]=action.payload;
            }
        }
    }
});

export const {addResult, updateResult}=resultSlice.actions;
export default resultSlice.reducer;