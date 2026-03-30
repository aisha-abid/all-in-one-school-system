import mongoose from "mongoose";

const classSchema=new mongoose.Schema(
    {
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        name:{type:String,required:true,trim:true},
        incharge:{
            type:mongoose.Schema.Types.ObjectId,
            ref:"Teacher",
            default:null}
    },
    {timestamps:true}
);
classSchema.index({ ownerId: 1, name: 1 }, { unique: true });
export default mongoose.model("Class",classSchema);
