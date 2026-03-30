import mongoose from "mongoose";
import Class from "../models/Class.js";
import ClassFee from "../models/ClassFee.js";
import Term from "../models/Term.js";

const syncClassFeeIndexes = async () => {
    const collection = mongoose.connection.collection("classfees");

    try {
        const indexes = await collection.indexes();
        const hasLegacyClassIdIndex = indexes.some(
            (index) => index.name === "classId_1" && index.unique
        );

        if (hasLegacyClassIdIndex) {
            await collection.dropIndex("classId_1");
            console.log("Dropped legacy ClassFee index: classId_1");
        }
    } catch (error) {
        if (error.codeName !== "NamespaceNotFound") {
            throw error;
        }
    }

    await ClassFee.syncIndexes();
    console.log("ClassFee indexes synced.");
};

const connectDB=async()=>{
    try{
        await mongoose.connect(process.env.MONGO_URI,{
            serverSelectionTimeoutMS:10000,
            socketTimeoutMS:45000,
            maxPoolSize:10,
            retryWrites:true,

        });
        await Class.syncIndexes();
        await syncClassFeeIndexes();
        await Term.syncIndexes();
        console.log("MongoDB Atlas connnected.");
        console.log("Class indexes synced.");
        console.log("Term indexes synced.");
    }catch(error){
        console.error("DB connection error:",error.message);
        console.log("Retrying in 5 second....");
        setTimeout(connectDB,5000);
    }
}
// Auto reconnect events
mongoose.connection.on("disconnected",()=>{
    console.log("MongoDb disconnected! Reconnecting...");
    setTimeout(connectDB,5000);
});
mongoose.connection.on('error',(err)=>{
    console.error('MongoDb error',err.message)
})
export default connectDB;
