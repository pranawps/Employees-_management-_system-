const express = require('express');
const { getLeaves, requestLeave, updateLeaveStatus } = require('../controllers/leaveController');

const router = express.Router();

router.get('/', getLeaves);
router.post('/', requestLeave);
router.patch('/:id/status', updateLeaveStatus);

module.exports = router;
