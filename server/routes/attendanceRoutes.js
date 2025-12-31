const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');

router.get('/percentage', attendanceController.getAttendancePercentage);

module.exports = router;