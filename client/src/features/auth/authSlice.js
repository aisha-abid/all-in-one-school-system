import {createAsyncThunk, createSlice} from "@reduxjs/toolkit";
import axios from "axios";
import { getMyProfile } from "../../api/authApi";


//Register API CAll
export const registerUser=createAsyncThunk(
    "auth/register",
    async(registerData,{rejectWithValue})=>{
        try{
            const res=await axios.post(
                "http://localhost:5000/api/auth/register",
                registerData
            );

            //token save
            localStorage.setItem("token",res.data.token);
            localStorage.setItem("user", JSON.stringify(res.data.user));


            return res.data;
        }catch(error){
            return rejectWithValue(
                error.response?.data?.message || "Signup Failed"
            );
        }
    }
);
//LOGIN API CALL
export const loginUser=createAsyncThunk(
"auth/login",
async(loginData,{rejectWithValue})=>{
    try{
        const res=await axios.post(
            "http://localhost:5000/api/auth/login",
            loginData
        );
        localStorage.setItem("token",res.data.token);
        localStorage.setItem("user", JSON.stringify(res.data.user));


        return res.data;
    }catch(error){
        return rejectWithValue(
            error.response?.data?.message || "Login Failed"
        );
    }
}
);

export const hydrateAuth = createAsyncThunk(
    "auth/hydrate",
    async (_, { rejectWithValue }) => {
        const token = localStorage.getItem("token");

        if (!token) {
            return { user: null, token: null, isAuthenticated: false };
        }

        try {
            const res = await getMyProfile();

            return {
                user: res.data,
                token,
                isAuthenticated: true,
            };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || "Session expired");
        }
    }
);

// Auth Slice
const authSlice=createSlice({
    name:"auth",
    initialState:{
        user: localStorage.getItem("user")
  ? JSON.parse(localStorage.getItem("user"))
  : null,

        token:localStorage.getItem("token") || null,
        isAuthenticated:!!localStorage.getItem("token"),
        authChecked:!localStorage.getItem("token"),
        loading:false,
        error:null
    },
    reducers:{
        logout:(state)=>{
            state.user=null;
            state.token=null;
            state.isAuthenticated=false;
            state.authChecked=true;
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            localStorage.removeItem("persist:root");
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(loginUser.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(loginUser.fulfilled,(state,action)=>{
          state.loading=false;
          state.user=action.payload.user;
          state.token=action.payload.token;
          state.isAuthenticated=true;
          state.authChecked=true;
        })
        .addCase(loginUser.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload;
            state.authChecked=true;
        })

        //Register
        .addCase(registerUser.pending,(state)=>{
            state.loading=true;
            state.error=null;
        })
        .addCase(registerUser.fulfilled,(state,action)=>{
            state.loading=false;
            state.user=action.payload.user;
            state.token=action.payload.token;
            state.isAuthenticated=true;
            state.authChecked=true;
        })
        .addCase(registerUser.rejected,(state,action)=>{
            state.loading=false;
            state.error=action.payload;
            state.authChecked=true;
        })
        .addCase(hydrateAuth.pending,(state)=>{
            state.authChecked=false;
        })
        .addCase(hydrateAuth.fulfilled,(state,action)=>{
            state.user=action.payload.user;
            state.token=action.payload.token;
            state.isAuthenticated=action.payload.isAuthenticated;
            state.authChecked=true;
            state.error=null;
        })
        .addCase(hydrateAuth.rejected,(state,action)=>{
            state.user=null;
            state.token=null;
            state.isAuthenticated=false;
            state.authChecked=true;
            state.error=action.payload || null;
            localStorage.removeItem("token");
            localStorage.removeItem("user");
        })
    }
});
export const {logout}=authSlice.actions;
export default authSlice.reducer;
