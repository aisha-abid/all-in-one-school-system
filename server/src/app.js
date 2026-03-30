import express from "express";
import cors from "cors"; 
import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import termRoutes from "./routes/termRoutes.js";
import attendanceRoutes from "./routes/attendanceRotes.js";
import syllabusRoutes from "./routes/syllabusRoutes.js";
import academicPlanRoutes from "./routes/academicPlanRoutes.js";
import timeTableRoutes from "./routes/timeTableRoute.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import SalaryRoutes from "./routes/SalaryRoutes.js";
import assessmentRoutes from "./routes/assessmentRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import teacherAttendanceRoutes from "./routes/teacherAttendanceRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import userRoutes from "./routes/userRoutes.js"



const app=express();
/* Middlewares */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors());

//Test Route or endpoint
app.get("/",(req,res)=>{
    res.send("School Management Backend Running");
});

//auth Routes
app.use("/api/auth",authRoutes);
app.use("/api/admin",adminRoutes);

app.use("/api/users", userRoutes)
app.use("/api/classes",classRoutes);
app.use("/api/students",studentRoutes);
app.use("/api/teachers",teacherRoutes);

app.use("/api/subjects",subjectRoutes);
app.use("/api/terms",termRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/teacher-attendance", teacherAttendanceRoutes);

app.use("/api/syllabus", syllabusRoutes);
app.use("/api/academic", academicPlanRoutes);
app.use("/api/timetable", timeTableRoutes);

app.use("/api/salaries",SalaryRoutes);


app.use("/api/assessments", assessmentRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/transactions", transactionRoutes);

app.use("/api",paymentRoutes);




app.use(errorHandler);

export default app;
