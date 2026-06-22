const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");
const multer = require("multer");

/* ─── MULTER CONFIG ─── */
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files allowed"), false);
    }
  }
});

/* ─── CREATE — Teacher ─── */
router.post("/create", async (req, res) => {
  try {
    const { title, subject, description, deadline, createdBy, maxMarks } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ error: "Title and subject required" });
    }

    const assignment = new Assignment({
      title,
      subject,
      description,
      deadline,
      createdBy,
      maxMarks: maxMarks || 20
    });

    await assignment.save();

    res.json({ message: "Assignment created", id: assignment._id });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─── GET ALL — Teacher ─── */
router.get("/", async (req, res) => {
  try {
    const data = await Assignment.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─── GET BY STUDENT EMAIL ─── */
router.get("/student/:email", async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });

    const result = assignments.map(a => {
      const sub = a.submissions.find(s => s.studentEmail === req.params.email);

      return {
        _id: a._id,
        title: a.title,
        subject: a.subject,
        description: a.description,
        deadline: a.deadline,
        maxMarks: a.maxMarks,
        submission: sub || null
      };
    });

    res.json(result);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─── SUBMIT — Student (WITH PDF UPLOAD) ─── */
router.post("/submit", upload.single("file"), async (req, res) => {
  try {
    const { assignmentId, studentEmail, notes } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "PDF file is required" });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const already = assignment.submissions.find(
      s => s.studentEmail === studentEmail
    );

    if (already) {
      return res.status(400).json({ error: "Already submitted" });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    assignment.submissions.push({
      studentEmail,
      fileUrl,
      notes: notes || ''
    });

    await assignment.save();

    res.json({
      message: "Assignment submitted successfully",
      fileUrl
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─── GIVE MARKS — Teacher ─── */
router.post("/marks", async (req, res) => {
  try {
    const { assignmentId, studentEmail, marks } = req.body;

    if (!assignmentId || !studentEmail || marks === undefined) {
      return res.status(400).json({
        error: "assignmentId, studentEmail and marks are required"
      });
    }

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const sub = assignment.submissions.find(
      s => s.studentEmail === studentEmail
    );

    if (!sub) {
      return res.status(404).json({ error: "Submission not found" });
    }

    sub.marks = marks;
    sub.status = "checked";

    await assignment.save();

    res.json({ message: "Marks saved" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;