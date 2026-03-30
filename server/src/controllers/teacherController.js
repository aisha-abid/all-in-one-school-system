import Teacher from "../models/Teacher.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";


  // ADD TEACHER

export const addTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.create({
      ...req.body,
      ownerId: getOwnerId(req.user),
    });
    res.status(201).json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


   //GET ALL TEACHERS

export const getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find(buildOwnerFilter(req.user));
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


  // UPDATE TEACHER

export const updateTeacher = async (req, res) => {
  try {
    const updated = await Teacher.findOneAndUpdate(
      buildOwnerFilter(req.user, { _id: req.params.id }),
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


   //DELETE TEACHER

export const deleteTeacher = async (req, res) => {
  try {
    await Teacher.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    res.json(req.params.id);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//Get Teacher by Id
export const getTeacherById = async (req, res) => {
  const teacher = await Teacher.findOne(buildOwnerFilter(req.user, { _id: req.params.id }));
  res.json(teacher);
};
