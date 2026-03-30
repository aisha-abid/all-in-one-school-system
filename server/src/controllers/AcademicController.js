import AcademicPlan from "../models/AcademicPlan.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";
const normalize = (value) => (value || "").trim().toLowerCase();
const findDuplicatePlan = async ({ ownerId, classId, subjectId, term, chapter, excludeId = null }) => {
  const candidates = await AcademicPlan.find({
    ownerId,
    classId,
    subjectId,
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  }).select("term chapter status");
  return candidates.find(
    (plan) =>
      normalize(plan.term) === normalize(term) &&
      normalize(plan.chapter) === normalize(chapter)
  );
};
/* ADD PLAN */
export const addPlan = async (req, res) => {
  try {
    const { classId, subjectId, term, month, chapter, teacher, status } = req.body;
    const ownerId = getOwnerId(req.user);
    if (!classId || !subjectId || !term || !month || !chapter || !teacher) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const duplicate = await findDuplicatePlan({ ownerId, classId, subjectId, term, chapter });
    if (duplicate) {
      const msg = normalize(duplicate.status) === "completed"
        ? "This chapter plan is already completed"
        : "This chapter is already planned";
      return res.status(400).json({ message: msg });
    }

    const plan = await AcademicPlan.create({
      ownerId,
      classId,
      subjectId,
      term: term.trim(),
      month: month.trim(),
      chapter: chapter.trim(),
      teacher: teacher.trim(),
      status,
    });
    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* UPDATE PLAN */
export const updatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await AcademicPlan.findOne(buildOwnerFilter(req.user, { _id: id }));
    if (!existing) {
      return res.status(404).json({ message: "Plan not found" });
    }

    const classId = req.body.classId || existing.classId;
    const subjectId = req.body.subjectId || existing.subjectId;
    const term = req.body.term || existing.term;
    const chapter = req.body.chapter || existing.chapter;

    const duplicate = await findDuplicatePlan({
      ownerId: existing.ownerId,
      classId,
      subjectId,
      term,
      chapter,
      excludeId: id,
    });
    if (duplicate) {
      const msg = normalize(duplicate.status) === "completed"
        ? "This chapter plan is already completed"
        : "This chapter is already planned";
      return res.status(400).json({ message: msg });
    }

    existing.classId = classId;
    existing.subjectId = subjectId;
    existing.term = term;
    existing.month = req.body.month || existing.month;
    existing.chapter = chapter;
    existing.teacher = req.body.teacher || existing.teacher;
    existing.status = req.body.status || existing.status;

    await existing.save();
    res.json(existing);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* GET ALL PLANS */
export const getPlans = async (req, res) => {
  try {
    const plans = await AcademicPlan.find(buildOwnerFilter(req.user))
      .populate("classId", "name")
      .populate("subjectId", "name");
    res.json(plans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/* DELETE PLAN */
export const deletePlan = async (req, res) => {
  try {
    await AcademicPlan.findOneAndDelete(buildOwnerFilter(req.user, { _id: req.params.id }));
    res.json({ message: "Plan deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
