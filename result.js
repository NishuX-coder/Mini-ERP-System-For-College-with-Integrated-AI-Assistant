const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const Result  = require('../models/Result');

/* ── Multer config ── */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '_' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') cb(null, true);
    else cb(new Error('Only PDF files allowed'), false);
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10 MB
});


router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { studentEmail, subject, marks, totalMarks, updatedBy } = req.body;

    if (!studentEmail || !subject || marks == null || !totalMarks) {
      return res.status(400).json({ error: 'studentEmail, subject, marks, totalMarks are required' });
    }

    // ── Role guard ──
    if (
      updatedBy &&
      !updatedBy.startsWith('teacher@') &&
      !updatedBy.startsWith('office@')
    ) {
      return res.status(403).json({ error: 'Only teacher or office can upload results' });
    }

    const marksNum      = parseFloat(marks);
    const totalMarksNum = parseFloat(totalMarks);

    if (isNaN(marksNum) || isNaN(totalMarksNum)) {
      return res.status(400).json({ error: 'marks and totalMarks must be numbers' });
    }
    if (marksNum > totalMarksNum) {
      return res.status(400).json({ error: 'marks cannot exceed totalMarks' });
    }

    // Build update object
    const updateData = {
      marks:      marksNum,
      totalMarks: totalMarksNum,
      updatedBy:  updatedBy || '',
    };

    // If a new PDF was uploaded, set fileUrl
    if (req.file) {
      updateData.fileUrl = '/uploads/' + req.file.filename;
    }

    // Recompute grade
    const pct = (marksNum / totalMarksNum) * 100;
    if      (pct >= 90) updateData.grade = 'O';
    else if (pct >= 80) updateData.grade = 'A+';
    else if (pct >= 70) updateData.grade = 'A';
    else if (pct >= 60) updateData.grade = 'B+';
    else if (pct >= 50) updateData.grade = 'B';
    else                updateData.grade = 'F';

    // Upsert: update if exists, else insert
    const result = await Result.findOneAndUpdate(
      { studentEmail: studentEmail.toLowerCase(), subject },
      { $set: updateData },
      { new: true, upsert: true, runValidators: true }
    );

    res.json({ message: 'Result saved successfully', result });
  } catch (err) {
    console.error('Result upload error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});

router.get('/student/:email', async (req, res) => {
  try {
    const results = await Result.find({
      studentEmail: req.params.email.toLowerCase()
    }).sort({ subject: 1 });
    res.json(results);
  } catch (err) {
    console.error('Fetch results error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


/* ----------------------------------------------- */
router.get('/all', async (req, res) => {
  try {
    const results = await Result.find().sort({ studentEmail: 1, subject: 1 });
    res.json(results);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Result.findByIdAndDelete(req.params.id);
    res.json({ message: 'Result deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;