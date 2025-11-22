const Task = require("../Model/taskmodel.js");
const Marks= require("../Model/marksmodel.js");


const createTask = async (req, res) => {
  const { name, total, term, type, classId, subjectId } = req.body;

  try {
    if (!name || !total || !term || !type || !subjectId) {
      return res.status(400).json({
        success: false,
        message: "Required fields missing",
      });
    }

    // ❗ FORMAL TASK LOGIC → GLOBAL TASK
    if (type === "formal") {
      // Create a single global task for the subject
      const newTask = await Task.create({
        name,
        total,
        term,
        type,
        subjectId,  // ✔ only subjectId
        // classId is NOT saved
      });

      return res.status(201).json({
        success: true,
        message: "Formal task created globally",
        data: newTask,
      });
    }

    // 📌 INFORMAL TASK → Requires classId
    if (!classId) {
      return res.status(400).json({
        success: false,
        message: "classId is required for informal tasks",
      });
    }

    const newTask = await Task.create({
      name,
      total,
      term,
      type,
      classId,
      subjectId
    });

    return res.status(201).json({
      success: true,
      message: "Informal task created",
      data: newTask,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const getAllTasks = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;

    const tasks = await Task.find({
      classId,
      subjectId
    });

    return res.status(200).json({
      success: true,
      message: "Tasks fetched successfully",
      data: tasks
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getAllTasksFormal = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;

    const tasks = await Task.find({ classId, subjectId });

    return res.status(200).json({
      success: true,
      message: "Tasks retrieved successfully",
      data: tasks
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "An internal server error occurred"
    });
  }
};

const getAllTasksInformal = async (req, res) => {
  try {
    const { classId, subjectId } = req.params;

    const tasks = await Task.find({ classId, subjectId });

    return res.status(200).json({
      success: true,
      message: "Tasks mil gaye!",
      data: tasks
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Server error aa gaya"
    });
  }
};

// task analysis
const informalgetTaskAnalysis = async (req, res) => {
  try {
    const { taskId } = req.params;

    // 1️⃣ Check if task exists
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found"
      });
    }

    // 2️⃣ Get marks for this task
    const marksData = await Marks.find({ taskId }).populate("learnerId");
    if (!marksData.length) {
      return res.status(404).json({
        success: false,
        message: "No marks found for this task"
      });
    }

    // 3️⃣ Map learner scores (NO TOTAL CALCULATION since single task)
    const learners = marksData.map(m => ({
      learnerId: m.learnerId._id,
      learnerName: m.learnerId.name,
      marks: m.marks
    }));

    const totalLearners = learners.length;
    const totalMarks = learners.reduce((sum, l) => sum + l.marks, 0);
    const average = (totalMarks / totalLearners).toFixed(2);

    // Pass = marks >= 30%
    const passCount = learners.filter(l => l.marks >= 30).length;
    const passRate = ((passCount / totalLearners) * 100).toFixed(2);

    // Level Distribution
    const levels = [
      { level: "1 (0-29%)", from: 0, to: 29 },
      { level: "2 (30-39%)", from: 30, to: 39 },
      { level: "3 (40-49%)", from: 40, to: 49 },
      { level: "4 (50-59%)", from: 50, to: 59 },
      { level: "5 (60-69%)", from: 60, to: 69 },
      { level: "6 (70-79%)", from: 70, to: 79 },
      { level: "7 (80-100%)", from: 80, to: 100 },
    ];

    const levelDistribution = levels.map(l => {
      const count = learners.filter(x => x.marks >= l.from && x.marks <= l.to).length;
      return {
        level: l.level,
        learners: count,
        percentage: ((count / totalLearners) * 100).toFixed(1),
      };
    });

    // Mark Range Chart
    const ranges = [
      { range: "0-9", from: 0, to: 9 },
      { range: "10-19", from: 10, to: 19 },
      { range: "20-29", from: 20, to: 29 },
      { range: "30-39", from: 30, to: 39 },
      { range: "40-49", from: 40, to: 49 },
      { range: "50-59", from: 50, to: 59 },
      { range: "60-69", from: 60, to: 69 },
      { range: "70-79", from: 70, to: 79 },
      { range: "80-89", from: 80, to: 89 },
      { range: "90-100", from: 90, to: 100 },
    ];

    const markRangeDistribution = ranges.map(r => {
      const count = learners.filter(x => x.marks >= r.from && x.marks <= r.to).length;
      return {
        range: r.range,
        learners: count,
        percentage: ((count / totalLearners) * 100).toFixed(1),
      };
    });

    // Response
    return res.json({
      success: true,
      task,
      summary: {
        learners: totalLearners,
        totalMarks,
        average,
        passCount,
        passRate,
      },
      levelDistribution,
      markRangeDistribution,
      chart: {
        levels: levelDistribution.map(l => l.learners),
        markRanges: markRangeDistribution.map(r => r.learners),
      },
      learners,
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};


const informalgetTermAnalysis = async (req, res) => {
  try {
    const { classId, subjectId, term } = req.params;

    // 1️⃣ Find all tasks under this Term
    const tasks = await Task.find({ classId, subjectId, term });

    if (!tasks.length) {
      return res.status(404).json({
        success: false,
        message: "No tasks found for this term"
      });
    }

    const taskIds = tasks.map(t => t._id);

    // 2️⃣ Get all marks for these tasks
    const marksData = await Marks.find({ taskId: { $in: taskIds } }).populate("learnerId");

    if (!marksData.length) {
      return res.status(404).json({
        success: false,
        message: "No marks found for this term"
      });
    }

    // 3️⃣ Prepare learner-wise total marks
    const learnerScores = {};

    marksData.forEach(m => {
      if (!learnerScores[m.learnerId._id]) {
        learnerScores[m.learnerId._id] = {
          learnerId: m.learnerId._id,
          learnerName: m.learnerId.name,
          total: 0,
        };
      }
      learnerScores[m.learnerId._id].total += m.marks;
    });

    const learnerTotals = Object.values(learnerScores);

    const totalLearners = learnerTotals.length;
    const totalMarks = learnerTotals.reduce((sum, l) => sum + l.total, 0);
    const averageMark = (totalMarks / totalLearners).toFixed(2);

    // Pass = total ≥ 30%
    const passCount = learnerTotals.filter(l => l.total >= 30).length;
    const passRate = ((passCount / totalLearners) * 100).toFixed(2);

    // --------------------------
    // LEVEL DISTRIBUTION (0–100)
    // --------------------------
    const levels = [
      { level: "1 (0-29%)", from: 0, to: 29 },
      { level: "2 (30-39%)", from: 30, to: 39 },
      { level: "3 (40-49%)", from: 40, to: 49 },
      { level: "4 (50-59%)", from: 50, to: 59 },
      { level: "5 (60-69%)", from: 60, to: 69 },
      { level: "6 (70-79%)", from: 70, to: 79 },
      { level: "7 (80-100%)", from: 80, to: 100 },
    ];

    const levelDistribution = levels.map(l => {
      const count = learnerTotals.filter(x => x.total >= l.from && x.total <= l.to).length;
      return {
        level: l.level,
        learners: count,
        percentage: ((count / totalLearners) * 100).toFixed(1),
      };
    });

    // --------------------------
    // MARK RANGE DISTRIBUTION
    // --------------------------
    const ranges = [
      { range: "0-9", from: 0, to: 9 },
      { range: "10-19", from: 10, to: 19 },
      { range: "20-29", from: 20, to: 29 },
      { range: "30-39", from: 30, to: 39 },
      { range: "40-49", from: 40, to: 49 },
      { range: "50-59", from: 50, to: 59 },
      { range: "60-69", from: 60, to: 69 },
      { range: "70-79", from: 70, to: 79 },
      { range: "80-89", from: 80, to: 89 },
      { range: "90-100", from: 90, to: 100 },
    ];

    const markRangeDistribution = ranges.map(r => {
      const count = learnerTotals.filter(x => x.total >= r.from && x.total <= r.to).length;
      return {
        range: r.range,
        learners: count,
        percentage: ((count / totalLearners) * 100).toFixed(1),
      };
    });

    // =====================
    // FINAL RESPONSE
    // =====================
    return res.json({
      success: true,
      summary: {
        learners: totalLearners,
        totalMarks,
        average: averageMark,
        passCount,
        passRate,
      },
      levelDistribution,
      markRangeDistribution,
      chart: {
        levels: levelDistribution.map(l => l.learners),
        markRanges: markRangeDistribution.map(r => r.learners),
      },
      learners: learnerTotals, 
      tasksCount: tasks.length
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error: err.message
    });
  }
};

const getAllFormalTasks = async (req, res) => {
  try {
    const { subjectId } = req.params;
    console.log("subjId",subjectId);

    const tasks = await Task.find({
      subjectId: subjectId,
      type: "formal"
    });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


const updateTask = async (req, res) => {
  try {
    const { taskId } = req.params;
    const { name, total, term, type, classId, subjectId } = req.body;

    // Check if task exists
    const existingTask = await Task.findById(taskId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Update fields only if provided
    existingTask.name = name ?? existingTask.name;
    existingTask.total = total ?? existingTask.total;
    existingTask.term = term ?? existingTask.term;
    existingTask.type = type ?? existingTask.type;
    existingTask.classId = classId ?? existingTask.classId;
    existingTask.subjectId = subjectId ?? existingTask.subjectId;

    await existingTask.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      data: existingTask,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { taskId } = req.params;

    // Check if task exists
    const existingTask = await Task.findById(taskId);
    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    // Delete task
    await Task.findByIdAndDelete(taskId);

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};




module.exports = { createTask , getAllTasks ,informalgetTaskAnalysis, informalgetTermAnalysis, getAllFormalTasks, updateTask, getAllTasksFormal,
  getAllTasksInformal,
    deleteTask
 };
