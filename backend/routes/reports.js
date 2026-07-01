const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthlyReport,
  getAgentReport
} = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/daily', getDailyReport);
router.get('/monthly', getMonthlyReport);
router.get('/agent/:agentId?', getAgentReport);

module.exports = router;

