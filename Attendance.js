const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema({
  email: String,
  subject: String,
  attended: Number,
  total: Number,
  percentage: Number
});

module.exports = mongoose.model("Attendance", attendanceSchema);