// File: Router/teacherRoutes.js
const express = require("express");
const router = express.Router();

const {
  CreateTeacher,
  GetTeachers,
  SingleTeacher,
  UpdateTeacher,
  DeleteTeacher,
  GetTeacherClasses,
  getTeacherById,
  getTeacherSubject,
  getTeacherAnalysis
} = require("../Controller/teacherController");

// Routes
router.post("/", CreateTeacher);
router.get("/", GetTeachers);
router.get("/classes/:id", getTeacherById);
router.get("/subject/:id", getTeacherSubject);
router.get("/analysis/:teacherId", getTeacherAnalysis);
router.get('/:tid/classes',GetTeacherClasses)
router.get("/:tid", SingleTeacher);
router.put("/:tid", UpdateTeacher);
router.delete("/:tid", DeleteTeacher);

module.exports = router;
