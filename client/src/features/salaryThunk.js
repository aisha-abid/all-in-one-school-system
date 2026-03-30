import { createAsyncThunk } from "@reduxjs/toolkit";
import axiosInstance from "../utils/axiosInstance";


export const fetchSalaries=createAsyncThunk(
    "salary/fetchSalaries",
    async({month,year},{rejectWithValue}) =>{
        try{
            const params = new URLSearchParams();
            if (month) params.set("month", month);
            if (year) params.set("year", year);
            const res=await axiosInstance.get(
                `/salaries?${params.toString()}`
            );
            return res.data;
        }catch(err){
            return rejectWithValue(
                err.response?.data?.message || err.message
            )
        }
    } 
)

// Create salary 
export const createSalary= createAsyncThunk(
    "salary/createSalary",
    async (data, {rejectWithValue})=>{
        try{
            const res=await axiosInstance.post("/salaries",data);
            return res.data;
        }catch(err){
            return rejectWithValue(
                err.response?.data?.message || err.message
            )
        }
    }
)
// update salary status...paid 
export const updateSalaryStatus=createAsyncThunk(
    "salary/updateStatus",
    async({ id, baseSalary, deductions, bonus, status }, {rejectWithValue})=>{
        try{
            const res=await axiosInstance.put(`/salaries/${id}`,{
           baseSalary,
           deductions,
           bonus,
           status,
   
            });
            return res.data;
        }catch(err){
            return rejectWithValue(
                err.response?.data?.message || err.message
            )
        }
    }
)
export const markSalaryPaid=createAsyncThunk(
    "salary/markPaid",
    async(id,{rejectWithValue})=>{
        try{
            const res=await axiosInstance.put(`/salaries/${id}/pay`);
            return res.data;
        }catch(err){
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
)
export const updatesalaryDetails=createAsyncThunk(
    "salary/updateDetails",
    async({id,baseSalary,deductions,bonus,status},{rejectWithValue})=>{
        try{
            const res=await axiosInstance.put(`/salaries/${id}`,{
                baseSalary,
                deductions,
                bonus,
                status
            });
            return res.data;
        }catch(err){
            return rejectWithValue(err.response?.data?.message || err.message);
        }
    }
)
