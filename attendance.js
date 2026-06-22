const express = require("express");
const router = express.Router();
const Attendance = require("../models/Attendance");

/* GET attendance by email */
router.get("/:email", async (req, res) => {
  try {
    const data = await Attendance.find({ email: req.params.email });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* UPDATE attendance (teacher) */
router.post("/", async (req, res) => {
  try {
    const { email, subject, attended, total } = req.body;

    if (!email || !subject || !attended || !total) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const percentage = Math.round((attended / total) * 100);

    let record = await Attendance.findOne({ email, subject });

    if (record) {
      record.attended = attended;
      record.total = total;
      record.percentage = percentage;
    } else {
      record = new Attendance({
        email,
        subject,
        attended,
        total,
        percentage
      });
    }

    await record.save();

    res.json({ message: "Attendance Updated", record });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;