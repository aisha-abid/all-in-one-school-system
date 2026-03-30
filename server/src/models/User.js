import mongoose from "mongoose";

const userSchema=new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            lowercase:true,
            index:true
        },
        password:{
            type:String,
            required:true,
        },
        role:{
            type:String,
            enum:["principal","assistant"],
            default:"assistant",
            required:true
        },
        status:{
            type:String,
            enum:["active","disabled"],
            default:"active"
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
            index: true
        },

    },
    {timestamps:true}
);
const User=mongoose.model("User",userSchema);

export default User;
