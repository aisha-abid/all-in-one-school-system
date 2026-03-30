import Syllabus from "../models/Syllabus.js";
import Subject from "../models/Subject.js";
import { buildOwnerFilter, getOwnerId } from "../utils/ownership.js";
const normalize = (value) => (value || "").trim().toLowerCase();

const recalcTotals = (syllabus) => {
  syllabus.totalSubjects = syllabus.subjects.length;

  syllabus.totalChapters = syllabus.subjects.reduce(
    (sum, s) => sum + s.chapters.length,
    0
  );

  syllabus.totalTopics = syllabus.subjects.reduce(
    (sum, s) =>
      sum +
      s.chapters.reduce(
        (cSum, c) => cSum + c.topics.length,
        0
      ),
    0
  );
};


/* ===============================
   ADD SYLLABUS / ADD SUBJECT
   =============================== */
export const addSyllabus = async (req, res) => {
  try {
    const { classId, subjectId, subjectName, term, chapters } = req.body;
    const ownerId = getOwnerId(req.user);
    const normalizedTerm = (term || "").trim().toLowerCase();
    if (!classId || !subjectId || !normalizedTerm) {
      return res.status(400).json({ message: "classId, subjectId and term are required" });
    }

    const subjectDoc = await Subject.findOne({ _id: subjectId, ownerId }).select("name classId");
    if (!subjectDoc) {
      return res.status(404).json({ message: "Subject not found" });
    }
    if (subjectDoc.classId?.toString() !== classId) {
      return res.status(400).json({ message: "Subject does not belong to selected class" });
    }
    const resolvedSubjectName = (subjectName || subjectDoc.name || "").trim();
    const providedChapters = Array.isArray(chapters) ? chapters : [];
    const seenChapters = new Set();
    for (const ch of providedChapters) {
      const key = normalize(ch?.title);
      if (!key) continue;
      if (seenChapters.has(key)) {
        return res.status(400).json({ message: `Chapter "${ch.title}" is already added` });
      }
      seenChapters.add(key);
    }

    let syllabus = await Syllabus.findOne({ ownerId, classId });

    // Agar syllabus pehle se exist karta hai
    if (syllabus) {
      const subjectExists = syllabus.subjects.some(
        (s) =>
          s.subjectId.toString() === subjectId &&
          ((s.term || "").trim().toLowerCase() === normalizedTerm)
      );

      if (subjectExists) {
        return res
          .status(400)
          .json({ message: "Subject already exists in this class for this term" });
      }

      syllabus.subjects.push({
        subjectId,
        subjectName: resolvedSubjectName,
        term,
        chapters: providedChapters,
      });
    } 
    // First time syllabus create ho raha
    else {
      syllabus = new Syllabus({
        ownerId,
        classId,
        subjects: [
          {
            subjectId,
            subjectName: resolvedSubjectName,
            term,
            chapters: providedChapters,
          },
        ],
      });
    }

   recalcTotals(syllabus);
await syllabus.save();
    res.status(201).json(syllabus);
  } catch (err) {
    console.error("ADD SYLLABUS ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   GET ALL SYLLABUS (TABLE VIEW)
   =============================== */
export const getSyllabus = async (req, res) => {
  try {
    const list = await Syllabus.find(buildOwnerFilter(req.user))
      .populate("classId", "name")
      .populate("subjects.subjectId", "name");

    res.json(list);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   GET SYLLABUS BY CLASS (VIEW PAGE)
   =============================== */
export const getSyllabusByClass = async (req, res) => {
  try {
    const syllabus = await Syllabus.findOne(buildOwnerFilter(req.user, {
      classId: req.params.classId,
    }))
      .populate("classId", "name")
      .populate("subjects.subjectId", "name");

    if (!syllabus) {
      return res.status(404).json({ message: "Syllabus not found" });
    }

    res.json(syllabus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   DELETE FULL SYLLABUS (CLASS)
   =============================== */
export const deleteSyllabusByClass = async (req, res) => {
  try {
    await Syllabus.findOneAndDelete(buildOwnerFilter(req.user, { classId: req.params.classId }));
    res.json({ message: "Syllabus deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   ADD CHAPTER
   =============================== */
export const addChapter = async (req, res) => {
  try {
    const { syllabusId, subjectId, title } = req.body;
    if (!syllabusId || !subjectId || !title?.trim()) {
      return res.status(400).json({ message: "syllabusId, subjectId and title are required" });
    }

    const syllabus = await Syllabus.findOne(buildOwnerFilter(req.user, { _id: syllabusId }));
    if (!syllabus)
      return res.status(404).json({ message: "Syllabus not found" });

    const subject = syllabus.subjects.find(
      (s) => s.subjectId.toString() === subjectId
    );
    if (!subject)
      return res.status(404).json({ message: "Subject not found" });

    const duplicateChapter = subject.chapters.some(
      (ch) => normalize(ch.title) === normalize(title)
    );
    if (duplicateChapter) {
      return res.status(400).json({ message: `Chapter "${title.trim()}" is already added` });
    }

    subject.chapters.push({ title: title.trim(), topics: [] });
    recalcTotals(syllabus);
await syllabus.save();
    res.json(syllabus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   ADD TOPIC
   =============================== */
export const addTopic = async (req, res) => {
  try {
    const { syllabusId, subjectId, chapterId, topicName } = req.body;
    if (!syllabusId || !subjectId || !chapterId || !topicName?.trim()) {
      return res.status(400).json({ message: "syllabusId, subjectId, chapterId and topicName are required" });
    }

    const syllabus = await Syllabus.findOne(buildOwnerFilter(req.user, { _id: syllabusId }));
    if (!syllabus)
      return res.status(404).json({ message: "Syllabus not found" });

    const subject = syllabus.subjects.find(
      (s) => s.subjectId.toString() === subjectId
    );
    if (!subject)
      return res.status(404).json({ message: "Subject not found" });

    const chapter = subject.chapters.id(chapterId);
    if (!chapter)
      return res.status(404).json({ message: "Chapter not found" });

    chapter.topics.push({ name: topicName.trim() });
recalcTotals(syllabus);
await syllabus.save();
    res.json(syllabus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   DELETE CHAPTER
   =============================== */
export const deleteChapter = async (req, res) => {
  try {
    const { syllabusId, chapterId } = req.params;
    const { subjectId } = req.query;
    if (!syllabusId || !chapterId || !subjectId) {
      return res.status(400).json({ message: "syllabusId, chapterId and subjectId are required" });
    }

    const syllabus = await Syllabus.findOne(buildOwnerFilter(req.user, { _id: syllabusId }));
    if (!syllabus) {
      return res.status(404).json({ message: "Syllabus not found" });
    }

    const subject = syllabus.subjects.find(
      (s) => s.subjectId.toString() === subjectId
    );
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    const chapter = subject.chapters.id(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: "Chapter not found" });
    }

    chapter.deleteOne();
    recalcTotals(syllabus);
    await syllabus.save();
    res.json(syllabus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};

/* ===============================
   DELETE TOPIC
   =============================== */
export const deleteTopic = async (req, res) => {
  try {
    const { syllabusId, chapterId, topicId } = req.params;
    const { subjectId } = req.query;
    if (!syllabusId || !chapterId || !topicId || !subjectId) {
      return res.status(400).json({ message: "syllabusId, chapterId, topicId and subjectId are required" });
    }

    const syllabus = await Syllabus.findOne(buildOwnerFilter(req.user, { _id: syllabusId }));
    if (!syllabus) {
      return res.status(404).json({ message: "Syllabus not found" });
    }

    const subject = syllabus.subjects.find(
      (s) => s.subjectId.toString() === subjectId
    );
    if (!subject) {
      return res.status(404).json({ message: "Subject not found" });
    }

    const chapter = subject.chapters.id(chapterId);
    if (!chapter) {
      return res.status(404).json({ message: "Chapter not found" });
    }

    const topic = chapter.topics.id(topicId);
    if (!topic) {
      return res.status(404).json({ message: "Topic not found" });
    }

    topic.deleteOne();
    recalcTotals(syllabus);
    await syllabus.save();
    res.json(syllabus);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
};
