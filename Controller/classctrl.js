const ClassModel = require('../Model/classmodel.js');

// Create Class
const createClass = async (req, res) => {
  const { class_name, section } = req.body;

  if (!class_name || !section) {
    return res.status(400).json({ message: "Please fill all the fields (class_name, section)" });
  }

  try {
    const newClass = new ClassModel({
      class_name,
      section
    });

    const data = await newClass.save();

    if (data) {
      return res.status(200).json({ message: "Class created successfully", success: true, data });
    } else {
      return res.status(400).json({ message: "Class creation error" });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Get All Classes
const getClass = async (req, res) => {
  try {
    const response = await ClassModel.find({});
    return res.status(200).json({ message: "Class fetch successfully", success: true, data: response });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

const getClassById = async (req, res) => {
  try {
    const { id } = req.params;

    const classData = await Class.findById(id)
      .populate("subjects")   // Populate Subject details
      .populate("learners");  // Populate Learner details

    if (!classData) {
      return res.status(404).json({ message: "Class not found", success: false });
    }

    res.status(200).json({
      message: "Class fetched successfully",
      success: true,
      data: classData
    });

  } catch (err) {
    res.status(500).json({ message: "Internal Server Error", error: err.message });
  }
};

// Delete Class
const deleteClass = async (req, res) => {
  try {
    const response = await ClassModel.findByIdAndDelete({ _id: req.params.did });
    if (response) {
      return res.status(200).json({ message: "Class deleted successfully", success: true, data: response });
    } else {
      return res.status(400).json({ message: "Class not found" });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Update Class
const updateClass = async (req, res) => {
  const { class_name, section } = req.body;
  const { uid } = req.params;

  if (!uid) {
    return res.status(400).json({ message: "Class ID is required" });
  }

  try {
    const updatedClass = await ClassModel.findByIdAndUpdate(
      uid,
      { class_name, section },
      { new: true, runValidators: true }
    );

    if (updatedClass) {
      return res.status(200).json({ message: "Class updated successfully", success: true, data: updatedClass });
    } else {
      return res.status(400).json({ message: "Error updating class" });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = { createClass, getClass, deleteClass, updateClass, getClassById };
