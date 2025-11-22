const Teacher = require("../Model/teacherModel.js");
const ClassModel = require("../Model/classmodel.js");
const Learner = require("../Model/learnermodel.js");
const Subject = require("../Model/subjectmodel.js");
const Task = require("../Model/taskmodel.js");
const Marks = require("../Model/marksmodel.js"); 

const TeacherDashboard = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate({
        path: "classes",
        populate: {
          path: "learners",   // ⭐ populate learners
          select: "_id first_name last_name"
        }
      });

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    // ⭐ Prepare results with learner count
    const classInfo = teacher.classes.map(cls => ({
      _id: cls._id,
      class_name: cls.class_name,
      section: cls.section,
      learnerCount: cls.learners ? cls.learners.length : 0
    }));

    return res.status(200).json({
      success: true,
      message: "Classes fetched",
      totalClasses: classInfo.length,       // ⭐ Class count
      totalLearners: classInfo.reduce((a, b) => a + b.learnerCount, 0), // ⭐ Total learners from all classes
      data: classInfo                       // ⭐ Class-wise learner count
    });

  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      error: error.message
    });
  }
};

const AdminDashboard = async (req, res) => {
  try {
    // ⭐ Get all classes
    console.log("Fetching classes for dashboard stats..."); 
    const classes = await ClassModel.find();

    // ⭐ Get all learners/students
    const learners = await Learner.find();

    // ⭐ Count
    const classesCount = classes.length;
    const learnersCount = learners.length;

    return res.status(200).json({
      success: true,
      message: "Dashboard stats fetched successfully",

      classesCount,
      learnersCount,

      classes,
      learners,
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};


const getAdminAnalysis = async (req, res) => {
  try {
    // 1️⃣ FETCH COUNTS
    const totalTeachers = await Teacher.countDocuments();
    const totalLearners = await Learner.countDocuments();
    const totalSubjects = await Subject.countDocuments();
    const totalClasses = await ClassModel.countDocuments();
    const totalTasks = await Task.countDocuments();

    // 2️⃣ GET ALL MARKS
    const marks = await Marks.find().populate("subjectId learnerId");

    // 3️⃣ Overall School Average %
    let overallAveragePercent = 0;
    if (marks.length > 0) {
      let totalPercent = 0;

      marks.forEach(m => {
        if (m.totalScore && m.totalMarks) {
          totalPercent += (m.totalScore / m.totalMarks) * 100;
        }
      });

      overallAveragePercent = totalPercent / marks.length;
    }

    // 4️⃣ PASS RATE
    const passThreshold = 40; // change if needed
    let passCount = 0;

    marks.forEach(m => {
      if (m.totalScore && m.totalMarks) {
        const percent = (m.totalScore / m.totalMarks) * 100;
        if (percent >= passThreshold) passCount++;
      }
    });

    const passRate = marks.length > 0 ? (passCount / marks.length) * 100 : 0;

    // 5️⃣ Subject-wise Avg %
    const subjects = await Subject.find();
    let subjectPerformance = [];

    for (let subject of subjects) {
      const subjectMarks = marks.filter(
        (m) => String(m.subjectId?._id) === String(subject._id)
      );

      if (subjectMarks.length === 0) {
        subjectPerformance.push({
          subject: subject.subject,
          averagePercent: 0
        });
        continue;
      }

      let sum = 0;

      subjectMarks.forEach(m => {
        sum += (m.totalScore / m.totalMarks) * 100;
      });

      subjectPerformance.push({
        subject: subject.subject,
        averagePercent: sum / subjectMarks.length
      });
    }

    // 6️⃣ Class-wise Avg %
    const classData = await ClassModel.find();
    let classPerformance = [];

    for (let cls of classData) {
      // Get learners in this class
      const learners = await Learner.find({ classId: cls._id });
      const learnerIds = learners.map(l => l._id);

      const classMarks = marks.filter(
        m => learnerIds.includes(String(m.learnerId?._id))
      );

      if (classMarks.length === 0) {
        classPerformance.push({
          className: cls.class_name + " " + cls.section,
          averagePercent: 0
        });
        continue;
      }

      let sum = 0;

      classMarks.forEach(m => {
        sum += (m.totalScore / m.totalMarks) * 100;
      });

      classPerformance.push({
        className: cls.class_name + " " + cls.section,
        averagePercent: sum / classMarks.length
      });
    }

    // 7️⃣ Class Distribution (Learners per class)
    const classDistribution = [];

    for (let cls of classData) {
      const learnerCount = await Learner.countDocuments({ classId: cls._id });

      classDistribution.push({
        className: cls.class_name + " " + cls.section,
        learners: learnerCount
      });
    }

    // 8️⃣ FINAL RESPONSE
    return res.status(200).json({
      success: true,
      data: {
        totalTeachers,
        totalLearners,
        totalClasses,
        totalSubjects,
        totalTasks,
        overallAveragePercent,
        passRate,
        subjectPerformance,
        classPerformance,
        classDistribution
      }
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ success: false, message: "Server Error" });
  }
};
module.exports = {  
  getAdminAnalysis,
  TeacherDashboard,
  AdminDashboard,
};