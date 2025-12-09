// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow requests from any origin (mobile apps, web)
app.use(express.json({ limit: '10mb' })); // Allow large JSON payloads (for bulk sync)
app.use(express.urlencoded({ extended: true }));

// Database Initialization (Create Tables if not exist)
async function initDB() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS attendance_records (
        id TEXT PRIMARY KEY,
        student_id TEXT,
        section_id TEXT,
        date TEXT,
        slot TEXT,
        status TEXT,
        od_status TEXT DEFAULT 'Normal',
        time TEXT,
        source TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ Database Table 'attendance_records' is ready.");
  } catch (err) {
    console.error("❌ Database Initialization Error:", err);
  }
}

// Run DB Init
initDB();

// API Routes
app.use('/api/attendance', attendanceRoutes);

// Health Check Route (to verify server is running)
app.get('/', (req, res) => {
  res.send('<h1>Attendance API is Online 🚀</h1><p>Status: Active</p>');
});

// Start Server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
