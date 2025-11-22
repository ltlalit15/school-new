const mongoose = require("mongoose");

const classSchema = new mongoose.Schema({
  class_name: { type: String, required: true },
  section: { type: String, required: true },
  subjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject"
  }],
  learners: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Learner"
  }],
  teachers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Teacher"
  }]
});

// FIX: Prevent OverwriteModelError
module.exports = mongoose.models.Class || mongoose.model("Class", classSchema);
