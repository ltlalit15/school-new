// const classmodel = require('../Model/classmodel');
const classmodel = require('../Model/classmodel.js');
// const ClassModel = require('../Model/classmodel');
const Learner = require('../Model/learnermodel.js');
const Subject = require('../Model/subjectmodel.js');

// Create Learner
const createLearner = async (req, res) => {
  const { name, surname ,classId,progressed} = req.body;
  console.log(req.body);
  if (!name || !surname || !classId) {
    return res.status(400).json({ message: "Please fill all fields (name, surname, classid)" });
  }

  try {
        // ⭐ NEW: Save learner with classId
    const newLearner = new Learner({ name, surname , classId ,progressed});
    const data = await newLearner.save();

     // ⭐ NEW: Add learner to Class → learners array
    
    await classmodel.findByIdAndUpdate(
      classId,
      { $push: { learners: data._id } }
    );

    if (data) {
      return res.status(200).json({ message: "Learner created successfully", success: true, data });
    } else {
      return res.status(400).json({ message: "Learner creation error" });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// get learners by classId
const getLearnersByClassId = async (req, res) => {
  try {
    const { classId } = req.params;

    const learners = await Learner.find({ classId });

    if (!learners.length) {
      return res.status(404).json({ message: "No learners found for this class" });
    }

    return res.status(200).json({
      message: "Learners fetched successfully",
      success: true,
      data: learners
    });

  } catch (err) {
    return res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
  }
};

// Get All Learners
const getLearners = async (req, res) => {
  try {
    const response = await Learner.find({}).populate("classId");
    return res.status(200).json({ message: "Learners fetched successfully", success: true, data: response });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Get Single Learner
const getSingleLearner = async (req, res) => {
  try {
     // ⭐ (4) Class details populate
    const response = await Learner.findOne({ _id: req.params.sid }).populate("classId");
    if (response) {
      return res.status(200).json({ message: "Learner fetched successfully", success: true, data: response });
    } else {
      return res.status(404).json({ message: "Learner not found" });
    }
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Delete Learner
// const deleteLearner = async (req, res) => {
//   try {
//     // const response = await Learner.findByIdAndDelete({ _id: req.params.did });
    
//     if (response) {
//       return res.status(200).json({ message: "Learner deleted successfully", success: true, data: response });
//     } else {
//       return res.status(404).json({ message: "Learner not found" });
//     }
//   } catch (error) {
//     console.log(error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };
// DELETE LEARNER
// ------------------------------
const deleteLearner = async (req, res) => {
  try {
    const learner = await Learner.findById(req.params.did);

    if (!learner) {
      return res.status(404).json({ message: "Learner not found" });
    }

    // ⭐ (5) Learner ko class ke learners array se remove karna
    await classmodel.findByIdAndUpdate(
      learner.classId,
      { $pull: { learners: learner._id } }
    );

    // ⭐ (6) Database se learner delete karna
    await Learner.findByIdAndDelete(learner._id);

    return res.status(200).json({
      message: "Learner deleted successfully",
      success: true
    });

  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
// Update Learner
// const updateLearner = async (req, res) => {
//   const { name, surname } = req.body;
//   const { uid } = req.params;

//   if (!uid) {
//     return res.status(400).json({ message: "Learner ID is required" });
//   }

//   try {
//     const updatedLearner = await Learner.findByIdAndUpdate(
//       uid,
//       { name, surname },
//       { new: true, runValidators: true }
//     );

//     if (updatedLearner) {
//       return res.status(200).json({ message: "Learner updated successfully", success: true, data: updatedLearner });
//     } else {
//       return res.status(404).json({ message: "Learner not found" });
//     }
//   } catch (error) {
//     console.error(error);
//     return res.status(500).json({ message: "Internal server error" });
//   }
// };
// UPDATE LEARNER
// ------------------------------
const updateLearner = async (req, res) => {
  const { name, surname, classId ,progressed} = req.body;
  const { uid } = req.params;

  try {
    const oldLearner = await Learner.findById(uid);

    if (!oldLearner) {
      return res.status(404).json({ message: "Learner not found" });
    }

    // ⭐ (7) Check if class change hui hai
    if (classId && classId !== oldLearner.classId?.toString()) {

      // ⭐ (8) Pehli purani class se learner remove karna
      await classmodel.findByIdAndUpdate(
        oldLearner.classId,
        { $pull: { learners: oldLearner._id } }
      );

      // ⭐ (9) Nayi class me learner add karna
      await classmodel.findByIdAndUpdate(
        classId,
        progressed,
        { $push: { learners: oldLearner._id } }
      );
    }

    // ⭐ (10) Learner document update karna (name, surname, classId)
    const updatedLearner = await Learner.findByIdAndUpdate(
      uid,
      { name, surname, classId,progressed },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      message: "Learner updated successfully",
      success: true,
      data: updatedLearner
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};



const addLearnerToSubject = async (req, res) => {
  try {
    // const { subjectId } = req.params;
    const { learnerId,subjectId } = req.body;

    // Add learner to subject array
    const subject = await Subject.findByIdAndUpdate(
      subjectId,
      { $addToSet: { learners: learnerId } },  // prevents duplicates
      { new: true }
    );

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Learner added to subject",
      subject
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

const removeLearnerFromSubject = async (req, res) => {
  try {
    // const { subjectId } = req.params;
    const { learnerId ,subjectId} = req.body;

    const subject = await Subject.findByIdAndUpdate(
      subjectId,
      { $pull: { learners: learnerId } },
      { new: true }
    );

    if (!subject) {
      return res.status(404).json({ success: false, message: "Subject not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Learner removed from subject",
      subject
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: "Internal Server Error" });
  }
};

module.exports = { createLearner, getLearners, getSingleLearner, deleteLearner, updateLearner ,getLearnersByClassId,
  addLearnerToSubject,
  removeLearnerFromSubject
};
