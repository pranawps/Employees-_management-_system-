const express = require('express');
const { getSettings, updateSettings, updatePassword } = require('../controllers/settingController');

const router = express.Router();

router.get('/', getSettings);
router.put('/', updateSettings);
router.put('/password', updatePassword);

module.exports = router;
