import mongoose from "mongoose";

const studentSchema=new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        studentName:{
            type:String,
            required:true,
            trim:true,
        },
         gender:{
         type:String,
         enum:["male","female"]
         },
         admissionDate:{
            type:Date,
         },
         studentClass:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Class",
            required:true,
         },
         studentId: {
            type: String,
            required: true,
            trim: true,
         },
         rollNumber:{
            type:Number,
            required:true,
         },
         parentName:{
            type:String,
         },
         contact:{
            type:String,
         },
         email:{
            type:String,
         },
         address:{
            type:String,
         },
         feeProfile: {
            feeYear: {
               type: Number,
               default: null,
            },
            classFee: {
               type: Number,
               default: 0,
               min: 0,
            },
            discount: {
               type: Number,
               default: 0,
               min: 0,
            },
            finalFee: {
               type: Number,
               default: 0,
               min: 0,
            },
         },
         status: {
            type: String,
            enum: ["active", "withdrawn"],
            default: "active",
         },
         withdrawalDate: {
            type: String,
            default: "",
         },
         withdrawalReason: {
            type: String,
            default: "",
         },
         promotionHistory: {
            type: [
                {
                    fromClass: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "Class",
                        default: null,
                    },
                    toClass: {
                        type: mongoose.Schema.Types.ObjectId,
                        ref: "Class",
                        default: null,
                    },
                    fromClassName: {
                        type: String,
                        default: "",
                    },
                    toClassName: {
                        type: String,
                        default: "",
                    },
                    promotedAt: {
                        type: String,
                        default: "",
                    },
                },
            ],
            default: [],
         },
         marks:{
            type:Map,
            of:Number,
            default:{}
         }
    },
    {timestamps:true}
);
studentSchema.index({ ownerId: 1, studentId: 1 }, { unique: true });
studentSchema.index({ ownerId: 1, studentClass: 1, rollNumber: 1 }, { unique: true });
const Student = mongoose.model("Student", studentSchema);

export default Student;
