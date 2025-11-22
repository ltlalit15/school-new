const mongoose = require("mongoose");

const learnerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  surname: { type: String, required: true },

  // ⭐ NEW FIELD: Learner belongs to a Class
  // This will store which class the learner is assigned to
  classId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Class",
    required: true   // ⭐ NEW: classId is required
  },
  progressed:{type:Boolean,default:false}
});

module.exports = mongoose.models.Learner || mongoose.model("Learner", learnerSchema);

