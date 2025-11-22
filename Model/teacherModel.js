// File: Model/teacherModel.js
const mongoose = require("mongoose");

const teacherSchema = new mongoose.Schema(
  {
    first_name: { type: String, required: true },
    last_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, required: true },
    qualification: { type: String, required: true },
    experience: { type: Number, required: true },

    // MULTIPLE SUBJECTS
    subject: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Subject",
        required: true
      }
    ],

    // MULTIPLE CLASSES
    classes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Class",
        required: true
      }
    ],

    role: {
      type: String,
      enum: ["teacher", "admin"],
      default: "teacher"
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

teacherSchema.pre("save", function (next) {
  if (!this.role) this.role = "teacher";
  next();
});

module.exports = mongoose.model("Teacher", teacherSchema);
