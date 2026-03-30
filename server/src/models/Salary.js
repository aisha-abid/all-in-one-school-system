import mongoose from "mongoose";

const salarySchema=new mongoose.Schema({
    ownerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true
    },
    staffId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Staff",
        required:true
    },
    staffName:{
        type:String,
        required:true,
    },
    month:String,
    year:Number,
    baseSalary:Number,
    deductions:{
        type:Number,
        default:0,
    },
    bonus:{
        type:Number,
        default:0
    },
    netSalary:Number,
    status:{
        type:String,
        enum:["Paid","Unpaid"],
        default:"Unpaid"
    },
    paymentDate:Date,
    remarks:String
},{timestamps:true});

export default mongoose.model("Salary",salarySchema);
