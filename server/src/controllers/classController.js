import Class from "../models/Class.js";
import Subject from "../models/Subject.js"
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";


// Assign Class Incharge
export const assignClassIncharge=async(req,res)=>{
    try{
        const {classId,teacherId}=req.body;
        const ownerFilter = buildOwnerFilter(req.user);
        const updatedClass = await Class.findOneAndUpdate({ ...ownerFilter, _id: classId },{
            incharge:teacherId,
        }, { new: true });

        if (!updatedClass) {
            return res.status(404).json({ message: "Class not found" });
        }

        const [totalStudents, totalSubjects] = await Promise.all([
            Student.countDocuments({ ...ownerFilter, studentClass: classId }),
            Subject.countDocuments({ ...ownerFilter, classId }),
        ]);

        res.json({
            ...updatedClass.toObject(),
            totalStudents,
            totalSubjects,
        });
    }catch(err){
        res.status(500).json({message:err.message})
    }
}
// Create Class 
export const createClass=async (req, res)=>{
    try{
        const rawName = req.body?.name;
        const name = rawName?.trim();
        if(!name) return res.status(400).json({message:"Class Name required"});
        const ownerId = getOwnerId(req.user);

        const exists=await Class.findOne({ ownerId, name });
        if(exists)
            return res.status(409).json({message:"Class already exists"});

        const newClass = await Class.create({ ownerId, name });
        res.status(201).json(newClass);
    }catch(err){
        if (err?.code === 11000) {
            return res.status(409).json({
                message: "This class name is blocked by a database unique index. If this is a different school/principal, remove the old global `name` index from MongoDB and keep only the `{ ownerId, name }` unique index.",
                index: err?.keyPattern,
                duplicate: err?.keyValue,
            });
        }
        res.status(500).json({error:err.message})
    }
};

// Update Class
export const updateClass=async (req,res)=>{
    try{
        const {id} =req.params;
        const updated=await Class.findOneAndUpdate (
            buildOwnerFilter(req.user, { _id: id }),
            {$set:req.body},
            {new:true});
        res.json(updated);
    }catch(err){
        res.status(500).json({error:err.message});
    }
};

// Delete Class
export const deleteClass=async(req,res)=>{
    try{
        const {id}=req.params;
        const ownerFilter = buildOwnerFilter(req.user);
        const enrolledStudents = await Student.countDocuments({ ...ownerFilter, studentClass: id });

        if (enrolledStudents > 0) {
            return res.status(400).json({
                message: "This class has enrolled students. Move or delete students first.",
            });
        }

        await Subject.deleteMany({ ...ownerFilter, classId:id});
        await Class.findOneAndDelete({ ...ownerFilter, _id:id });

        res.json({message:"Class deleted"})
    }catch(err){
        res.status(500).json({error:err.message})
    }
};
//get toal of students and objects in each class
export const getClasses=async (req,res) =>{
    try{
        const ownerFilter = buildOwnerFilter(req.user);
        const classes=await Class.find(ownerFilter).sort({name:1});

        const result=await Promise.all(
            classes.map(async(cls)=>{
                const totalStudents=await Student.countDocuments({
                    ...ownerFilter,
                    studentClass:cls._id,
                });
                 const totalSubjects = await Subject.countDocuments({
          ...ownerFilter,
          classId: cls._id,
        });
        return{
            ...cls.toObject(),
            totalStudents,
            totalSubjects,
        };
            })
        );
        res.json(result);
    }catch(err){
        res.status(500).json({error:err.message});

    }
};
