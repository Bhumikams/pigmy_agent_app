const express = require('express');
const router = express.Router();
const {
  getDailyReport,
  getMonthlyReport,
  getAgentReport
} = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

// All report routes require login
router.use(authenticate);

// /api/reports/daily
router.get('/daily', getDailyReport);

// /api/reports/monthly
router.get('/monthly', getMonthlyReport);

// /api/reports/agent or /api/reports/agent/:agentId
router.get('/agent/:agentId?', getAgentReport);

module.exports = router;
