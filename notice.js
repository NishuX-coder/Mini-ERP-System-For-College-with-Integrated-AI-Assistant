const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const Notice  = require('../models/Notice');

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
  limits: { fileSize: 10 * 1024 * 1024 }
});

/* ─────────────────────────────────────
   POST /api/notice/create
   Teacher or office only
───────────────────────────────────── */
router.post('/create', upload.single('file'), async (req, res) => {
  try {
    const { title, description, postedBy, type, subject } = req.body;

    if (!title || !postedBy) {
      return res.status(400).json({ error: 'title and postedBy are required' });
    }

    // ── Role guard ──
    if (
      !postedBy.startsWith('teacher@') &&
      !postedBy.startsWith('office@')
    ) {
      return res.status(403).json({ error: 'Only teacher or office can post notices' });
    }

    const noticeData = {
      title:       title.trim(),
      description: description?.trim() || '',
      postedBy:    postedBy.trim(),
      type:        type || 'notice',
      subject:     subject || 'All Subjects',
      fileUrl:     req.file ? '/uploads/' + req.file.filename : '',
    };

    const notice = await Notice.create(noticeData);
    res.json({ message: 'Notice posted successfully', notice });
  } catch (err) {
    console.error('Notice create error:', err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
});


router.get('/', async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.json(notices);
  } catch (err) {
    console.error('Fetch notices error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


/* ----------------------------------------------------- */
router.delete('/:id', async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: 'Notice deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;