const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  studentEmail: { type: String, required: true, lowercase: true, trim: true },
  subject:      { type: String, required: true, trim: true },
  marks:        { type: Number, required: true, min: 0 },
  totalMarks:   { type: Number, required: true, min: 1 },
  grade:        { type: String, default: '' },
  fileUrl:      { type: String, default: '' },   // relative: /uploads/filename.pdf
  updatedBy:    { type: String, default: '' },   // teacher or office email
}, { timestamps: true });

// Compound unique index: one result per student per subject
ResultSchema.index({ studentEmail: 1, subject: 1 }, { unique: true });

// Auto-compute grade before saving
ResultSchema.pre('save', function(next) {
  const pct = (this.marks / this.totalMarks) * 100;
  if      (pct >= 90) this.grade = 'O';
  else if (pct >= 80) this.grade = 'A+';
  else if (pct >= 70) this.grade = 'A';
  else if (pct >= 60) this.grade = 'B+';
  else if (pct >= 50) this.grade = 'B';
  else                this.grade = 'F';
  next();
});

module.exports = mongoose.model('Result', ResultSchema);