const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  description: { type: String, default: '', trim: true },
  fileUrl:     { type: String, default: '' },  // relative: /uploads/filename.pdf
  postedBy:    { type: String, required: true, trim: true },
  type:        {
    type: String,
    enum: ['notice', 'assignment', 'exam', 'event'],
    default: 'notice'
  },
  subject:     { type: String, default: 'All Subjects', trim: true },
}, { timestamps: true });

module.exports = mongoose.model('Notice', NoticeSchema);