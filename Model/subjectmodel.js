// File: Model/subjectModel.js
const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema({
  phase: { type: String, required: true },
  grade: { type: String, required: true },
  subject: { type: String, required: true },
   // ⭐ NEW FIELD: Store the Class ID to link a subject to a class
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",        // ⭐ Reference to Class model
    required: true       // ⭐ Subject must belong to a class
  }
 
});

// FIX: Changed model name from "subject" to "Subject" (PascalCase)
module.exports = mongoose.models.Subject || mongoose.model("Subject", subjectSchema);
