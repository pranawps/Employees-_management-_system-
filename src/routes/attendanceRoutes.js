const express = require('express');
const { getAttendance, markAttendance } = require('../controllers/attendanceController');

const router = express.Router();

router.get('/', getAttendance);
router.post('/', markAttendance);

module.exports = router;
