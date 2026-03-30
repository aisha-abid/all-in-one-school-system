import express from "express";
import { authorize, protect } from "../middlewares/authMiddleware.js";
import {
  addChapter,
  addSyllabus,
  addTopic,
  deleteChapter,
  deleteSyllabusByClass,
  deleteTopic,
  getSyllabus,
  getSyllabusByClass,
} from "../controllers/SyllabusController.js";

const router = express.Router();

router.get("/",protect,authorize("principal","assistant"), getSyllabus);
router.get("/class/:classId",protect,authorize("principal","assistant"), getSyllabusByClass);
router.post("/",protect,authorize("principal","assistant"), addSyllabus);
router.delete("/:classId",protect,authorize("principal","assistant"), deleteSyllabusByClass);

router.post("/chapter",protect,authorize("principal","assistant"), addChapter);
router.post("/topic",protect,authorize("principal","assistant"),  addTopic);
router.delete("/:syllabusId/chapters/:chapterId",protect,authorize("principal","assistant"), deleteChapter);
router.delete("/:syllabusId/chapters/:chapterId/topics/:topicId",protect,authorize("principal","assistant"), deleteTopic);

export default router;

