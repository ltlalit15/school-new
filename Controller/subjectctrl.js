const Subject = require("../Model/subjectmodel.js");
const ClassModel = require("../Model/classmodel.js"); // ⭐ NEW: import Class model
const Teacher = require("../Model/teacherModel.js");
// Create Subject
const createSubject = async (req, res) => {
  // const { phase, grade, subject } = req.body;
    const { phase, grade, subject, classId } = req.body;  // ⭐ NEW: classId added

  if (!phase || !grade || !subject || !classId) {
    return res.status(400).json({ message: "Please fill all fields (phase, grade, subject)" });
  }

  try {
     
     // ⭐ NEW: Check if the provided class exists
    const classDoc = await ClassModel.findById(classId);
    if (!classDoc) {
      return res.status(404).json({ message: "Class not found" });
    }
    // 
    const newSubject = new Subject({ phase, grade, subject, classId  });


    // 
      const data = await newSubject.save();
    // ⭐ NEW: Add this subject to class.subjects array
    classDoc.subjects.push(data._id);
    await classDoc.save();
    // const data = await newSubject.save();

    return res.status(200).json({ message: "Subject created successfully", success: true, data });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Get All Subjects
// const getSubjects = async (req, res) => {
//   try {

//      const response = await Subject.find({});
//      // ⭐ UPDATED: Populate class details
//     const response = await Subject.find({}).populate("class", "class_name section");
//     return res.status(200).json({ message: "Subjects fetched successfully", success: true, data: response });
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };
// Get Subjects (all OR by classId)
const getSubjects = async (req, res) => {
  try {
    const { classId } = req.query; // classId will come from query param

    let filter = {};

    // 👉 If classId is given, filter subjects
    if (classId) {
      filter.classId = classId;
    }

    // 👉 Fetch subjects (filtered or all)
    
    const response = await Subject.find(filter)
      .populate("classId", "class_name section");

    return res.status(200).json({
      message: "Subjects fetched successfully",
      success: true,
      data: response,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getSubjectsByTeacher = async (req, res) => {
  try {
    const { teacherId } = req.params;

    // find teacher + populate subjects
    const teacher = await Teacher.findById(teacherId)
      .populate("subject"); // 🔥 will fix blank subject issue

    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: "Teacher not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Subjects fetched successfully",
      data: teacher.subject,  // return subject list only
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


// Get Single Subject
const getSingleSubject = async (req, res) => {
  try {
    const response = await Subject.findOne({ _id: req.params.sid });
    if (!response) {
      return res.status(404).json({ message: "Subject not found" });
    }
    return res.status(200).json({ message: "Subject fetched successfully", success: true, data: response });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Delete Subject
const deleteSubject = async (req, res) => {
  try {
    // console.log(req.params)
    const response = await Subject.findByIdAndDelete({ _id: req.params.did });

    if (!response) {
      return res.status(404).json({ message: "Subject not found" });
    }
    
    // ⭐ NEW: remove subject id from class.subjects array
    await ClassModel.findByIdAndUpdate(
      response.class,
      { $pull: { subjects: response._id } }
    );

    return res.status(200).json({ message: "Subject deleted successfully", success: true, data: response });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Update Subject
const updateSubject = async (req, res) => {
  const { phase, grade, subject, classId } = req.body;  // ⭐ classId added
  const { uid } = req.params;

  if (!uid) {
    return res.status(400).json({ message: "Subject ID is required" });
  }

  try {
    const subjectDoc = await Subject.findById(uid);
    if (!subjectDoc) return res.status(404).json({ message: "Subject not found" });

    const oldClassId = subjectDoc.classId?.toString(); // ⭐ Track old class

    // ⭐ If a class change is requested
    if (classId) {
      const newClass = await ClassModel.findById(classId);
      if (!newClass) return res.status(404).json({ message: "New class not found" });
      subjectDoc.classId = classId;   // ⭐ update class
    }

    // normal field updates
    if (phase !== undefined) subjectDoc.phase = phase;
    if (grade !== undefined) subjectDoc.grade = grade;
    if (subject !== undefined) subjectDoc.subject = subject;

    const updated = await subjectDoc.save();

    // ⭐ If class changed, update both classes
    if (classId && oldClassId !== classId) {
      if (oldClassId) {
        await ClassModel.findByIdAndUpdate(oldClassId, { $pull: { subjects: uid } });
      }
      await ClassModel.findByIdAndUpdate(classId, { $addToSet: { subjects: uid } });
    }

    return res.status(200).json({ message: "Subject updated successfully", success: true, data: updated });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


module.exports = { createSubject, getSubjects, getSingleSubject, deleteSubject, updateSubject,
  getSubjectsByTeacher
 };
