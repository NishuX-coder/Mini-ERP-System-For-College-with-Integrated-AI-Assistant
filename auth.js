const express = require("express");
const router = express.Router();

const User = require("../models/User"); // if you are using this

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    if (user.password !== password) {
      return res.status(400).json({ error: "Invalid password" });
    }

    let role = "student";

    if (email.startsWith("teacher@")) role = "teacher";
    else if (email.startsWith("office@")) role = "office";

    res.json({
      message: "Login successful",
      email: user.email,
      role
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;