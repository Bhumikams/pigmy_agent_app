const express = require('express');
const router = express.Router();
const {
  getAgentEarnings,
  getTotalCollection,
  getDailyReport,
  getCollectionSummary,
  getPerformanceReport
} = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

// @route   GET /api/reports/agent-earnings/:agentId
// @desc    Get agent earnings summary
// @access  Private
router.get('/agent-earnings/:agentId', authenticate, getAgentEarnings);

// @route   GET /api/reports/total-collection
// @desc    Get total collection summary (admin only)
// @access  Private (Admin only)
router.get('/total-collection', authenticate, authorize('admin'), getTotalCollection);

// @route   GET /api/reports/daily
// @desc    Get daily collection report
// @access  Private
router.get('/daily', authenticate, getDailyReport);

// @route   GET /api/reports/collection-summary
// @desc    Get collection summary with date range
// @access  Private
router.get('/collection-summary', authenticate, getCollectionSummary);

// @route   GET /api/reports/performance
// @desc    Get performance report
// @access  Private (Admin only)
router.get('/performance', authenticate, authorize('admin'), getPerformanceReport);

module.exports = router;