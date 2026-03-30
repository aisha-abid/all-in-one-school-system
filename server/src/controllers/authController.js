import User from "../models/User.js"; //db se user find karny k liyay 
import bcrypt from "bcryptjs";  //password compare krny k liya 
import jwt from "jsonwebtoken"; //login k baad token generate karny k liya 


//Register or Signup
export const registerUser=async(req,res)=>{
    try{
        const {name,email,password,role}=req.body;
        if(!name|| !email || !password|| !role){
            return res.status(400).json({message:"All fields are requied"});
        }
        if (role !== "principal") {
            return res.status(403).json({
                message: "Assistant account can only be created by a principal"
            });
        }
        // Check if user already exists
        const userExists=await User.findOne({email:email.toLowerCase()});
        if(userExists){
            return res.status(400).json({message:"Usesr already exists"});
        }
        // Hash Password
        const hashedPassword=await bcrypt.hash(password,10);

        // Create User
        const user=await User.create({
            name,
            email:email.toLowerCase(),
            password:hashedPassword,
            role,
            ownerId: null
        });
        if (!user.ownerId) {
            user.ownerId = user._id;
            await user.save();
        }
        // Generate Token 
        const token=jwt.sign(
            {id:user._id,role:user.role},
            process.env.JWT_SECRET,
            {expiresIn:"1d"}
        );

        // Response
        res.status(201).json({
            message:"Signup Successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                role:user.role
            }
        });
    }catch(error){
        res.status(500).json({message:error.message});
    }
};


// Login 
export const loginUser=async(req, res)=>{
    try{
        const {email,password}=req.body;

        //check user
        const user=await User.findOne({email:email.toLowerCase()});
        if(!user){
            return res.status(400).json({message:"Invalid Credentials"});
        }

        //check password
        const isMatch=await bcrypt.compare(password,user.password);
        if(!isMatch){
            return res.status(400).json({message:"Invalid credentials"});
        }

        //generate token
        const token=jwt.sign(
            {id: user._id, role:user.role},
            process.env.JWT_SECRET,
            {expiresIn:"1d"}
        );

        res.json({
            message:"Login Successful",
            token,
            user:{
                id:user._id,
                name:user.name,
                role:user.role
            }
        });
    }
    catch(error){
        res.status(500).json({message:error.message})
    }
};

