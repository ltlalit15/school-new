const Task = require("../Model/taskmodel.js");
const Class = require("../Model/classmodel.js");
const Subject = require("../Model/subjectmodel.js");
const Learner = require("../Model/learnermodel.js");
const Marks = require("../Model/marksmodel.js")
// exports.submitMarks = async (req, res) => {
//   const { classId, subjectId, taskId } = req.params;
//   const { marks,learnerId } = req.body;

//   try {
//     const task = await Task.findById(taskId);
//     if (!task) return res.status(404).json({ message: "Task not found" });

//     // Validation
//     for (let m of marks) {
//       if (m.mark > task.total) {
//         return res.status(400).json({
//           message: `Marks for learner ${m.learnerId} exceed task total (${task.total})`
//         });
//       }
//     }

//     // Save / update marks
//     const operations = marks.map(m =>
//       Marks.findOneAndUpdate(
//         { taskId, learnerId: m.learnerId },
//         { mark: m.mark },
//         { upsert: true, new: true }
//       )
//     );

//     await Promise.all(operations);

//     return res.status(200).json({
//       success: true,
//       message: "Marks submitted successfully"
//     });

//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({ message: "Server Error" });
//   }
// };

// get marks of a task

const submitMarks = async (req, res) => {
  // const { classId, subjectId, taskId } = req.params;
  console.log('submitMarks called with body:', req.body);
  const { marks,classId, subjectId, taskId } = req.body; // marks = [{ learnerId, mark }, ...]

  try {
    const task = await Task.findById(taskId);
    if (!task) return res.status(404).json({ message: "Task not found" });

    // Validation
    for (let m of marks) {
      if (m.mark > task.total) {
        return res.status(400).json({
          message: `Marks for learner ${m.learnerId} exceed task total (${task.total})`
        });
      }
    }

    // Save / update marks with classId and subjectId
    const operations = marks.map(m =>
      Marks.findOneAndUpdate(
        { taskId, learnerId: m.learnerId },
        {
          classId,
          subjectId,
          taskId,
          learnerId: m.learnerId,
          mark: m.mark
        },
        { upsert: true, new: true }
      )
    );

    await Promise.all(operations);

    return res.status(200).json({
      success: true,
      message: "Marks submitted successfully"
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error" });
  }
};

const getMarks = async (req, res) => {
  try {
    const { taskId } = req.params;

    // 1️⃣ Get Task
    const task = await Task.findById(taskId)
      .populate("classId")
      .populate("subjectId");

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // 2️⃣ Task type check — only informal allowed
    if (task.type !== "informal") {
      return res.status(400).json({
        success: false,
        message: "This API works only for INFORMAL tasks"
      });
    }

    const classId = task.classId?._id;

    if (!classId) {
      return res.status(404).json({
        success: false,
        message: "Class not found for this informal task"
      });
    }

    // 3️⃣ Get class learners
    const classData = await Class.findById(classId).populate("learners");

    if (!classData) {
      return res.status(404).json({
        success: false,
        message: "Class data not found"
      });
    }

    // 4️⃣ Get marks
    const marksList = await Marks.find({ taskId });

    // 5️⃣ Generate final learner list
    const finalLearners = classData.learners.map((learner) => {
      const markEntry = marksList.find(
        (m) => String(m.learnerId) === String(learner._id)
      );

      const marksObtained = markEntry ? markEntry.mark : null;

      const percentage =
        marksObtained !== null
          ? (marksObtained / task.total) * 100
          : null;

      // LEVEL Logic
      let level = "-";
      if (percentage !== null) {
        if (percentage >= 80) level = "7";
        else if (percentage >= 70) level = "6";
        else if (percentage >= 60) level = "5";
        else if (percentage >= 40) level = "3";
        else if (percentage >= 30) level = "2";
        else level = "1";
      }

      // PASS/FAIL Logic
      let result = "-";
      if (percentage !== null) {
        result = percentage >= 30 ? "pass" : "fail";
      }

      return {
        learnerId: learner._id,
        learnerName: learner.name + " " + learner.surname,
        mark: marksObtained,
        percentage: percentage !== null ? percentage.toFixed(2) : null,
        level,
        result
      };
    });

    // 6️⃣ Final Response
    return res.status(200).json({
      success: true,
      task: {
        id: task._id,
        name: task.name,
        totalMarks: task.total,
        term: task.term,
        type: task.type
      },
      learners: finalLearners
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server Error" });
  }
};



module.exports = {
  getMarks,
  submitMarks
};
