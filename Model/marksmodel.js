const mongoose = require("mongoose");

const marksSchema = new mongoose.Schema({
  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
    required: true
  },
  
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
  },
  learnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Learner",
    required: true
  },
  mark: {
    type: Number,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.models.Marks || mongoose.model("Marks", marksSchema);

