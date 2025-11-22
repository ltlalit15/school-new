const express = require("express");
const router = express.Router();
const { createTask, getAllTasks, informalgetTaskAnalysis, informalgetTermAnalysis , getAllFormalTasks, updateTask,
    getAllTasksFormal,
    getAllTasksInformal,
        deleteTask,
 } = require("../Controller/taskController");
const { getMarks, submitMarks } = require("../Controller/marksController");


// Term-wise analysis

// --------------------- ANALYSIS ROUTES ---------------------
router.get("/analysis/term/:classId/:subjectId/:term", informalgetTermAnalysis);
router.get("/analysis/:taskId", informalgetTaskAnalysis);

// --------------------- MARKS ROUTES ------------------------
router.get("/marks/:taskId", getMarks);
router.post("/marks", submitMarks);

// --------------------- TASK FILTER ROUTES ------------------
router.get("/formal/:subjectId", getAllFormalTasks);
router.get("/formal/:classId/:subjectId", getAllTasksFormal);
router.get("/informal/:classId/:subjectId", getAllTasksInformal);

// --------------------- GENERAL TASK ROUTES -----------------
router.get("/:classId/:subjectId", getAllTasks);

// --------------------- CRUD TASK ROUTES --------------------
router.post("/", createTask);
router.put("/:taskId", updateTask);
router.delete("/:taskId", deleteTask);


module.exports = router;
 