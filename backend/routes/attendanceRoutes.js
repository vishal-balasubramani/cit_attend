// routes/attendanceRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../controllers/attendanceController');

// POST /api/attendance/sync
// Used by Advisor App to push offline data
router.post('/sync', controller.syncAttendance);

// GET /api/attendance/report/:section/:date
// Used by Coordinators or Web Dashboard to view data
router.get('/report/:section/:date', controller.getReport);

module.exports = router;
