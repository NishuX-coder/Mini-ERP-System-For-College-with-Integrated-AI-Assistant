const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  subject:     { type: String, required: true },
  description: { type: String, default: '' },
  deadline:    { type: Date },
  createdBy:   { type: String },
  maxMarks:    { type: Number, default: 20 },

  submissions: [
    {
      studentEmail: String,
      fileUrl:      String,
      notes:        { type: String, default: '' },
      marks:        { type: Number, default: null },
      status:       { type: String, default: 'submitted' }
    }
  ]
}, { timestamps: true });

module.exports = mongoose.model("Assignment", assignmentSchema);