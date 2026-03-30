import User from "../models/User.js"
import bcrypt from "bcryptjs"
import { getOwnerId } from "../utils/ownership.js";

// ── Get My Profile ──────────────────────────────
export const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password")
        if (!user) return res.status(404).json({ message: "User not found" })
        res.json(user)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Update Profile ──────────────────────────────
export const updateProfile = async (req, res) => {
    try {
        const { name, email } = req.body
        const user = await User.findByIdAndUpdate(
            req.user._id,
            { name, email },
            { new: true }
        ).select("-password")
        res.json(user)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Change Password ─────────────────────────────
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body

        const user = await User.findById(req.user._id)
        if (!user) return res.status(404).json({ message: "User not found" })

        // Current password check
        const isMatch = await bcrypt.compare(currentPassword, user.password)
        if (!isMatch) {
            return res.status(400).json({ message: "Current password is incorrect" })
        }

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 10)
        await user.save()

        res.json({ message: "Password changed successfully" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Get All Assistants ──────────────────────────
export const getAssistants = async (req, res) => {
    try {
        const assistants = await User.find({
            role: "assistant",
            ownerId: getOwnerId(req.user)
        }).select("-password")
        res.json(assistants)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Create Assistant ────────────────────────────
export const createAssistant = async (req, res) => {
    try {
        const { name, email, password } = req.body

        const exists = await User.findOne({ email: email.toLowerCase() })
        if (exists) {
            return res.status(400).json({ message: "Email already registered" })
        }

        const hashedPassword = await bcrypt.hash(password, 10)
        const assistant = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: "assistant",
            status: "active",
            ownerId: getOwnerId(req.user)
        })

        res.status(201).json({
            _id:    assistant._id,
            name:   assistant.name,
            email:  assistant.email,
            role:   assistant.role,
            status: assistant.status
        })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Toggle Assistant Status ─────────────────────
export const toggleAssistantStatus = async (req, res) => {
    try {
        const assistant = await User.findOne({
            _id: req.params.id,
            role: "assistant",
            ownerId: getOwnerId(req.user)
        })
        if (!assistant) return res.status(404).json({ message: "Assistant not found" })

        assistant.status = assistant.status === "active" ? "disabled" : "active"
        await assistant.save()

        res.json(assistant)
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}

// ── Delete Assistant ────────────────────────────
export const deleteAssistant = async (req, res) => {
    try {
        await User.findOneAndDelete({
            _id: req.params.id,
            role: "assistant",
            ownerId: getOwnerId(req.user)
        })
        res.json({ message: "Assistant deleted" })
    } catch (err) {
        res.status(500).json({ message: err.message })
    }
}
