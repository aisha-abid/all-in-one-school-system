import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getOwnerId } from "../utils/ownership.js";

export const createAssistant=asyncHandler(async(req,res)=>{
    const {name,email,password}=req.body;

    if(!name || !email || !password){
        res.status(400);
        throw new Error("All fields required");
    } 
    const normalizedEmail = email.toLowerCase();
    const exists=await User.findOne({email: normalizedEmail});
    if(exists){
        res.status(400);
        throw new Error("Email already exists");
    }
    const hashed=await bcrypt.hash(password,12);

    const assistant=await User.create({
        name,
        email: normalizedEmail,
        password:hashed,
        role:"assistant",
        ownerId: getOwnerId(req.user)
    });
    res.status(201).json({
        id:assistant._id,
        name:assistant.name,
        email:assistant.email
    })
})

export const getAssistants=asyncHandler(async(req,res)=>{
    const data=await User.find({
        role:"assistant",
        ownerId: getOwnerId(req.user)
    })
    .select("-password");
    res.json(data);
})

export const toggleStatus=asyncHandler(async(req,res)=>{
    const assistant=await User.findOne({
        _id: req.params.id,
        role: "assistant",
        ownerId: getOwnerId(req.user)
    });
    if(!assistant || assistant.role !== "assistant"){
        res.status(404);
        throw new Error("Assistant not found");
    }

    assistant.status = assistant.status === "active" ? "disabled" : "active";

    await assistant.save();
    res.json({message:"Status updated", assistant})
});

export const deleteAssistant = asyncHandler(async (req, res) => {
    const assistant = await User.findOne({
        _id: req.params.id,
        role: "assistant",
        ownerId: getOwnerId(req.user)
    });
    if (!assistant || assistant.role !== "assistant") {
        res.status(404);
        throw new Error("Assistant not found");
    }

    await assistant.deleteOne();
    res.json({ message: "Assistant deleted" });
});

export const getMyProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }
    res.json(user);
});

export const updateProfile = asyncHandler(async (req, res) => {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    if (email) {
        const normalizedEmail = email.toLowerCase();
        const existing = await User.findOne({
            email: normalizedEmail,
            _id: { $ne: user._id },
        });
        if (existing) {
            res.status(400);
            throw new Error("Email already exists");
        }
        user.email = normalizedEmail;
    }

    if (name) {
        user.name = name;
    }

    await user.save();
    res.json({
        message: "Profile updated",
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
        },
    });
});

export const changePassword = asyncHandler(async (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        res.status(400);
        throw new Error("Current password and new password are required");
    }

    if (newPassword.length < 6) {
        res.status(400);
        throw new Error("New password must be at least 6 characters");
    }

    const user = await User.findById(req.user._id);
    if (!user) {
        res.status(404);
        throw new Error("User not found");
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
        res.status(400);
        throw new Error("Current password is incorrect");
    }

    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();

    res.json({ message: "Password changed successfully" });
});
