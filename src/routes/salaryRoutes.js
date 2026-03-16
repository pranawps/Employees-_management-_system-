const express = require('express');
const {
  getCurrentPayroll,
  generateSalaryHistory,
  getSalaryHistory,
} = require('../controllers/salaryController');

const router = express.Router();

router.get('/current', getCurrentPayroll);
router.post('/generate', generateSalaryHistory);
router.get('/history', getSalaryHistory);

module.exports = router;
