import mongoose from "mongoose";

const TopicSchema=new mongoose.Schema({
    name:String,
});

const ChapterSchema=new mongoose.Schema({
    title:String,
    topics:[TopicSchema],
});
  const subjectsSchema= new mongoose.Schema({
    subjectId:{type:mongoose.Schema.Types.ObjectId, ref:"Subject"},
    subjectName:String,
    term:String,
    chapters:[ChapterSchema],
  });
const SyllabusSchema=new mongoose.Schema({
    ownerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    },
    classId:{type:mongoose.Schema.Types.ObjectId, ref: "Class", required:true},
    subjects:[subjectsSchema],

    totalSubjects:{type:Number,default:0},
    totalChapters:{type:Number,default:0},
    totalTopics:{type:Number,default:0},
    
},{timestamps:true});

SyllabusSchema.index({ ownerId: 1, classId: 1 }, { unique: true });

export default mongoose.model("Syllabus",SyllabusSchema);
