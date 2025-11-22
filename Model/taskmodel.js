// const mongoose = require("mongoose");

// const taskSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   total: { type: Number, required: true },
//   term: { type: Number, required: true },

//   type: {
//     type: String,
//     enum: ["informal", "formal"],
//     required: true,
//   },

//   classId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Class",
//     required: true,
//   },

//   subjectId: {
//     type: mongoose.Schema.Types.ObjectId,
//     ref: "Subject",
//     required: true,
//   }
// });

// module.exports = mongoose.model("Task", taskSchema);
const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    // ⭐ CHANGE #1:
    // classId is required ONLY for informal tasks.
    required: ()=>{
      return this.type === "informal";
    },
  },
  subjectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Subject",
    required: true
  },
  name: { type: String, required: true },
  total: { type: Number, required: true },  // total marks
  term: { type: Number, required: true },   // 1 / 2 / 3
  type: { type: String, enum: ["informal","formal"], required: true }
}, { timestamps: true });

module.exports = mongoose.models.Task || mongoose.model("Task", taskSchema);