import { createSlice } from "@reduxjs/toolkit";

const TeacherSalarySlice=createSlice({
 name:"teacherSalary",
 initialState:{
    list:[],
 },
 reducers:{
    setSalary:(state,action)=>{
        const existing=state.list.find(
            s=>
                s.teacherId===action.payload.teacherId &&
            s.month === action.payload.month
        );
        if(existing){
            existing.status=action.payload.status;
        }else{
            state.list.push({
                ...action.payload,
                status:"Unpaid",
            })
        }
    },
    updateSalaryStatus(state, action) {
  const { teacherId, month, status } = action.payload;

  const salary = state.list.find(
    s => s.teacherId === teacherId && s.month === month
  );

  if (salary) {
    salary.status = status;
  }
}
    
 },
 

})
export const {setSalary,updateSalaryStatus}=TeacherSalarySlice.actions;
export default TeacherSalarySlice.reducer;