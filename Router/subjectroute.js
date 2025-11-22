const express = require("express");
const router = express.Router();
const ApplyMiddleware = require("../Middileware/Auth");

const {
  createSubject,
  getSubjects,
  getSingleSubject,
  deleteSubject,
  updateSubject,
  getSubjectsByTeacher
} = require("../Controller/subjectctrl");

// Routes
router.post("/", createSubject);
router.get("/", getSubjects);
router.get("/:id", getSubjects);
router.get("/teacher/:teacherId", getSubjectsByTeacher);

router.get("/:sid", getSingleSubject);
router.patch("/:uid", updateSubject);
router.delete("/:did", deleteSubject);

module.exports = router;
