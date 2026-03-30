import mongoose from "mongoose";

const subjectSchema=new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name:{type:String,required:true},
        code:{type:String,required:true},
        teacher:{type:mongoose.Schema.Types.ObjectId,
                 ref:"Teacher"
        },
        classId:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Class",
            required:true
        }
    },
    {timestamps:true}
);
subjectSchema.index({ ownerId: 1, classId: 1, name: 1 });
export default mongoose.model("Subject",subjectSchema);
