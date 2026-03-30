import Subject from "../models/Subject.js";
import Class from "../models/Class.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";

export const addSubject = async (req, res) => {
  try {
    const { name, code, teacher, classId } = req.body;
    const ownerId = getOwnerId(req.user);
    if (!name || !classId) {
      return res.status(400).json({ error: "Required fields missing" });
    }

    if (code && code.trim()) {
      const codeExists = await Subject.findOne({
        ownerId,
        code: code.trim().toUpperCase(),
        classId,
      });
      if (codeExists) {
        return res.status(400).json({
          message: `Code "${code}" already exists in this class`,
        });
      }
    }

    const nameExists = await Subject.findOne({
      ownerId,
      name: { $regex: new RegExp("^" + name.trim() + "$", "i") },
      classId,
    });
    if (nameExists) {
      return res.status(400).json({
        message: `"${name}" already exists in this class`,
      });
    }

    const subject = await Subject.create({
      ownerId,
      name: name.trim(),
      code: code ? code.trim().toUpperCase() : "",
      teacher: teacher || null,
      classId,
    });

    const populated = await Subject.findById(subject._id).populate("teacher", "teacherName");
    res.status(201).json(populated);
  } catch (err) {
    console.log("Add Subject Error", err.message);
    res.status(500).json({ error: err.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, code, teacher, classId } = req.body;

    const existing = await Subject.findOne(buildOwnerFilter(req.user, { _id: id }));
    if (!existing) {
      return res.status(404).json({ message: "Subject not found" });
    }

    const targetClassId = classId || existing.classId;

    if (code && code.trim()) {
      const codeExists = await Subject.findOne({
        ownerId: existing.ownerId,
        _id: { $ne: id },
        classId: targetClassId,
        code: code.trim().toUpperCase(),
      });
      if (codeExists) {
        return res.status(400).json({
          message: `Code "${code}" already exists in this class`,
        });
      }
    }

    if (name && name.trim()) {
      const nameExists = await Subject.findOne({
        ownerId: existing.ownerId,
        _id: { $ne: id },
        classId: targetClassId,
        name: { $regex: new RegExp("^" + name.trim() + "$", "i") },
      });
      if (nameExists) {
        return res.status(400).json({
          message: `"${name}" already exists in this class`,
        });
      }
    }

    existing.name = name ? name.trim() : existing.name;
    existing.code = code ? code.trim().toUpperCase() : existing.code;
    existing.teacher = teacher || null;
    existing.classId = targetClassId;

    await existing.save();

    const populated = await Subject.findById(existing._id).populate("teacher", "teacherName");
    res.json(populated);
  } catch (err) {
    console.log("Update Subject Error", err.message);
    res.status(500).json({ error: err.message });
  }
};

export const getSubjectsByClass = async (req, res) => {
  try {
    const ownerFilter = buildOwnerFilter(req.user);
    const classes = await Class.find(ownerFilter);

    const result = await Promise.all(
      classes.map(async (cls) => {
        const subjects = await Subject.find({ ...ownerFilter, classId: cls._id }).populate("teacher", "teacherName");

        return {
          classId: cls._id,
          className: cls.name,
          subjects,
        };
      })
    );

    res.json(result);
  } catch (err) {
    console.log("FETCH SUBJECT ERROR", err);
    res.status(500).json({ error: err.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    await Subject.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    res.json({ message: "Subject deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getTeacherSubjects = async (req, res) => {
  const { id } = req.params;

  const subjects = await Subject.find(buildOwnerFilter(req.user, { teacher: id })).populate("classId", "name");

  res.json(subjects);
};
