require('dotenv').config();

const express  = require("express");
const mongoose = require("mongoose");
const cors     = require("cors");
const path     = require("path");

const app = express();

app.use(cors());
app.use(express.json());

/* ─── SERVE UPLOADED FILES ─── */
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ─── CONNECT MONGODB ─── */
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ DB Error:", err));

/* ─── TEST ROUTE ─── */
app.get("/", (req, res) => {
  res.send("Backend Running 🚀");
});

/* ─── ROUTES ─── */
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

const attendanceRoutes = require("./routes/attendance");
app.use("/api/attendance", attendanceRoutes);

const assignmentRoutes = require("./routes/assignment");
app.use("/api/assignment", assignmentRoutes);

const resultRoutes = require("./routes/result");
app.use("/api/result", resultRoutes);

const noticeRoutes = require("./routes/notice");
app.use("/api/notice", noticeRoutes);

/* ─── 404 HANDLER ─── */
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

/* ─── GLOBAL ERROR HANDLER ─── */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong" });
});

/* ─── START SERVER ─── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});