const { get } = require("mongoose");
const Teacher = require("../Model/teacherModel.js");
const bcrypt = require("bcryptjs");

// ===== Create Teacher =====

const CreateTeacher = async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      email,
      password,
      phone,
      qualification,
      experience,
      subject,
      classes
    } = req.body;

    // Check email exists
    const existingUser = await Teacher.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Teacher already exists" });

    // Must be array  
    if (!Array.isArray(subject) || subject.length === 0) {
      return res.status(400).json({ message: "Subjects must be an array" });
    }

    if (!Array.isArray(classes) || classes.length === 0) {
      return res.status(400).json({ message: "Classes must be an array" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new teacher
    const teacher = new Teacher({
      first_name,
      last_name,
      email,
      password: hashedPassword,
      phone,
      qualification,
      experience,
      subject,
      classes
    });

    const data = await teacher.save();
    res
      .status(201)
      .json({ message: "Teacher created successfully", success: true, data });
  } catch (err) {
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message
    });
  }
};

// ===== Get All Teachers =====
const GetTeachers = async (req, res) => {
  try {
    // The populate paths MUST match the field names in the teacherSchema
   // ⭐ CHANGE: populate("class_id") → populate("classes")
const teachers = await Teacher.find()
  .populate("subject")
  .populate("classes");   // ⭐ CHANGE

    
    res.status(200).json({ message: "Teachers fetched", success: true, data: teachers });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};

const getTeacherById = async (req, res) => {
  try {
    const teacherId = req.params.id;

    const teacher = await Teacher.findById(teacherId)
      .populate("classes"); // ⭐ All class details here

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.status(200).json({
      success: true,
      data: teacher
    });

  } catch (err) {
    res.status(500).json({
      message: "Internal Server Error",
      error: err.message
    });
  }
};


// ===== Get Single Teacher =====
const SingleTeacher = async (req, res) => {
  try {
    // const teacher = await Teacher.findById(req.params.tid)
    //   .populate("subject")
    //   .populate("class_id");
    // ⭐ CHANGE: populate("class_id") → populate("classes")
const teacher = await Teacher.findById(req.params.tid)
  .populate("subject")
  .populate("classes");   // ⭐ CHANGE

    
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.status(200).json({ message: "Teacher fetched", success: true, data: teacher });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};

// ===== Update Teacher =====
const UpdateTeacher = async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    if (password) rest.password = await bcrypt.hash(password, 10);

    const teacher = await Teacher.findByIdAndUpdate(
  req.params.tid,
  { $set: rest },
  { new: true }
)
.populate("subject")
.populate("classes");     // ⭐ CHANGE


    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.status(200).json({ message: "Teacher updated", success: true, data: teacher });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};

// ===== Delete Teacher =====
const DeleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.tid);
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.status(200).json({ message: "Teacher deleted", success: true, data: teacher });
  } catch (err) {
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};

// get teacher classes 
// ⭐ NEW API: Fetch only classes of a teacher
const GetTeacherClasses = async (req, res) => {
  try {
    // ⭐ CHANGE: populate classes
    const teacher = await Teacher.findById(req.params.tid)
      .populate("classes");

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    return res.status(200).json({
      message: "Classes fetched",
      success: true,
      data: teacher.classes  // ⭐ CHANGE
    });

  } catch (error) {
    return res.status(500).json({ message: "Internal Server Error", error: error.message });
  }
};


const getTeacherSubject = async (req, res) => {
  try {
    const teacherId = req.params.id;
    console.log(teacherId);

    // Teacher find + only subject populate
    const teacher = await Teacher.findById(teacherId)
      .populate("subject"); // ⭐ Only subject detail

    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    res.status(200).json({
      success: true,
      subject: teacher.subject   // ⭐ Full subject object
    });

  } catch (err) {
    res.status(500).json({
      message: "Error",
      error: err.message
    });
  }
};


const getTeacherAnalysis = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // ⭐ CHANGE 1:
    // Pehle classes and subjects alag-alag find ho rahe the.
    // Ab ham teacher ko hi populate kar rahe hain (subjects + classes dono)
    const teacher = await Teacher.findById(teacherId)
      .populate("classes")
      .populate("subject");
   
      // console.log(teacher)
    if (!teacher) {
      return res.status(404).json({ success: false, message: "Teacher not found" });
    }

    // ⭐ CHANGE 2:
    // Ab teacher ke andar ke classes use ho rahe hain, na ki ALL classes.
    const classIds = teacher.classes.map(c => c._id);

    // ⭐ CHANGE 3:
    // Teacher ke subject array se subject IDs le rahe hain.
    const subjectIds = teacher.subject.map(s => s._id);

    // ⭐ CHANGE 4:
    // Learners sirf teacher ke classes se count honge.
    const learners = await Learner.find({ classId: { $in: classIds } });
    const totalLearners = learners.length;

    // ⭐ CHANGE 5:
    // Teacher ke populated subjects hi use karna hai. Ye correct structure hai.
    const subjects = teacher.subject;
    const totalSubjects = subjects.length;

    // ⭐ CHANGE 6:
    // Task model mein subjectId field name hai, subject nahi.
    const tasks = await Task.find({ subjectId: { $in: subjectIds } })
      .select("_id total subjectId");

    const taskIds = tasks.map(t => t._id);

    // ⭐ CHANGE 7:
    // Sare tasks ke marks fetch — correct field: taskId
    const marks = await Marks.find({ taskId: { $in: taskIds } });

    // ⭐ CHANGE 8:
    // Learner wise score grouping — correct logic
    let learnerScores = {};
    marks.forEach(m => {
      if (!learnerScores[m.learnerId]) learnerScores[m.learnerId] = 0;
      learnerScores[m.learnerId] += m.marksObtained;
    });

    // ⭐ CHANGE 9:
    // Total possible marks — sum of all teacher’s tasks total
    const totalPossibleMarks = tasks.reduce((sum, t) => sum + t.total, 0);

    // ⭐ CHANGE 10:
    // Averaging formula fix
    const scoreValues = Object.values(learnerScores);
    const averageScore = scoreValues.length
      ? Number(((scoreValues.reduce((a, b) => a + b, 0) / (scoreValues.length * totalPossibleMarks)) * 100).toFixed(2))
      : 0;

    // ⭐ CHANGE 11:
    // Subject-wise analysis fix:
    //  - sub.subject (correct field)
    //  - matching on subjectId not subject
    const subjectPerformance = subjects.map(sub => {
      const subTasks = tasks.filter(t => t.subjectId.toString() === sub._id.toString());
      const subTaskIds = subTasks.map(t => t._id);

      const subMarks = marks.filter(m => subTaskIds.includes(m.taskId.toString()));

      const totalEarned = subMarks.reduce((sum, m) => sum + m.marksObtained, 0);
      const totalPossible = subTasks.reduce((sum, t) => sum + t.total, 0);

      const avg = totalPossible ? ((totalEarned / totalPossible) * 100).toFixed(2) : 0;

      return {
        subject: sub.subject, // ⭐ Correct field name
        average: Number(avg)
      };
    });

    // ⭐ CHANGE 12:
    // Class wise distribution sirf teacher ki classes ke liye
    const classDistribution = await Promise.all(
      teacher.classes.map(async c => {
        const count = await Learner.countDocuments({ classId: c._id });
        return {
          className: `${c.class_name} ${c.section}`,
          learners: count
        };
      })
    );

    // ⭐ FINAL RESPONSE
    return res.status(200).json({
      success: true,
      data: {
        totalLearners,
        totalSubjects,
        averageScore,
        subjectPerformance,
        classDistribution
      }
    });

  } catch (error) {
    console.error("Teacher analysis error:", error);
    res.status(500).json({
      success: false,
      message: "Server Error"
    });
  }
};



// Export all functions
module.exports = {
  CreateTeacher,
  GetTeachers,
  getTeacherAnalysis,
  SingleTeacher,
  UpdateTeacher,
  DeleteTeacher,
  GetTeacherClasses,
  getTeacherById,
  getTeacherSubject
};