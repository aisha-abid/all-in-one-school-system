import React, { useEffect, useState } from 'react'
import { loginUser, registerUser } from '../features/auth/authSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

const AuthForm = ({onClose}) => {
  const dispatch=useDispatch();
  const navigate=useNavigate();
  const {loading,error}=useSelector((state)=>state.auth);
  const {isAuthenticated,user}=useSelector((state)=>state.auth)
  const [state, setState]=useState("login");
  const [name, setName]=useState("");
  const [role,setRole]=useState("");
  const [email, setEmail]=useState("");
  const [password, setPassword]=useState("");
  const [errors, setErrors]=useState({});
  
  
  useEffect(()=>{
    if(isAuthenticated){
      if(user.role=== "principal"){
        navigate("/admin")
      }else if(user.role==="assistant"){
        navigate("/assistant")
      }
      onClose?.();
    }
  },[isAuthenticated,user,navigate,onClose]);
  

  // Validate function
  const validate = () =>{
    const newErrors={};

    if(state === "register"){
      if(!name.trim()) newErrors.name = "Name is required";
      else if(name.length <3) newErrors.name ="Name must be at least 3 characters";
    }

    if(!email.trim()) newErrors.email="Email is required";
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      newErrors.email="Enter a valid email";

    if(!password.trim()) newErrors.password="Password is required";
    else if(password.length<6) newErrors.password="Password must be at least 6 characters";


    if(state === "login" && !role) newErrors.role = "Role is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }


  const handleSubmit=(e)=>{
  e.preventDefault();

  if(!validate()) return; 
  if(state=== "login"){
      dispatch(
    loginUser({
      email,
      password,
      role
    })
  )
  }else{
    dispatch(
      registerUser({
        name,
        email,
        password,
        role: "principal"
      })
    )
  }
  console.log({name,email,role,password});
  setName("");
  setEmail("");
  setPassword(""); 
}
  return (
    <form
    onSubmit={handleSubmit}
     className='flex flex-col gap-4 m-auto items-start px-8 py-12 w-80 text-gray-500 rounded-lg shadow-xl border border-gray-200 sm:w-[352px]'>
      <p className='text-2xl font-bold m-auto'>
        <span className='text-primary'>User</span>{" "}{state === "login" ? "Login" : "Sign Up"}
      </p>

      {state === "register" && (
      <div className='w-full'>
        <label>Name</label>
        <input type="text"
        placeholder='Enter your name'
        value={name}
        onChange={(e)=> setName(e.target.value)}
        className='border rounded w-full p-2 mt-1'
        required />
        {errors.name && <p className='text-red-500 text-sm'>{errors.name}</p>}
      </div>
      )
}
      <div className='w-full'>
        <label>Role</label>
        {state === "login" ? (
          <>
            <select
              className='border rounded w-full p-2 mt-1'
              value={role}
              onChange={(e)=>setRole(e.target.value)}>
              <option value="">Select a role</option>
              <option value="principal">Principal</option>
              <option value="assistant">Assistant</option>
            </select>
            {errors.role && <p className='text-red-500 text-sm'>{errors.role}</p>}
          </>
        ) : (
          <input
            type="text"
            value="Principal"
            className='border rounded w-full p-2 mt-1 bg-gray-100'
            disabled
          />
        )}
      </div>

      <div className='w-full'>
        <label>Email</label>
        <input type="email"
       placeholder='Enter Email' 
       className='border rounded w-full p-2 mt-1'
       value={email}
       disabled={loading}
       onChange={(e)=> setEmail(e.target.value)}
      required/>
      </div>

      <div className='w-full'>
        <label>Password</label>
        <input type="password"
         placeholder='Enter Password'
         className='border rounded w-full p-2 mt-1'
         value={password}
         disabled={loading}
         onChange={(e)=>setPassword(e.target.value)}
          />
          {errors.password && <p className='text-red-500 text-sm'>{errors.password}</p>}
      </div>
      
      <p
      className='text-sm cursor-pointer text-gray-500'
      onClick={()=>{
        setState(state==="login" ? "register" : "login");
        setRole(state === "login" ? "principal" : "");
        setErrors({})
      }}>
        {state === "login" ? (
    <span>Create an account? <span>Click Here</span></span>
        ):(
          <span>Already have an account?{" "} <span>Click here</span></span>
        )

        }
      </p>
      <button
      type='submit'
      disabled={loading}
      className={`w-full py-2 rounded-md text-white
      ${loading? "bg-gray-400 cursor-not-allowed":"bg-primary hover:bg-acccent"}`}> 
        {loading? "Logging in..." : state === "register" ? "Create Account" : "Login"}</button>
        {error && (
  <p className="text-red-500 text-sm text-center">
    {error}
  </p>
)}
   </form>
  )
}

export default AuthForm
