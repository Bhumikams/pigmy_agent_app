const express = require('express');
const router = express.Router();
const {
  createDeposit,
  getDeposits,
  getDepositById,
  getCustomerDeposits,
  getDepositsByDate,
  getAgentDeposits,
  getDepositReceipt
} = require('../controllers/depositController');
const { authenticate, authorize, authorizeCustomerAccess } = require('../middleware/auth');

// @route   POST /api/deposits
// @desc    Create new deposit
// @access  Private (Agent only)
router.post('/', authenticate, authorize('agent'), createDeposit);

// @route   GET /api/deposits
// @desc    Get all deposits (filtered by role)
// @access  Private
router.get('/', authenticate, getDeposits);

// @route   GET /api/deposits/:id
// @desc    Get single deposit
// @access  Private
router.get('/:id', authenticate, getDepositById);

// @route   GET /api/deposits/customer/:customerId
// @desc    Get deposits for a specific customer
// @access  Private
router.get('/customer/:customerId', authenticate, authorizeCustomerAccess, getCustomerDeposits);

// @route   GET /api/deposits/date/:date
// @desc    Get deposits by date (YYYY-MM-DD)
// @access  Private
router.get('/date/:date', authenticate, getDepositsByDate);

// @route   GET /api/deposits/agent/:agentId
// @desc    Get deposits for a specific agent
// @access  Private
router.get('/agent/:agentId', authenticate, getAgentDeposits);

// @route   GET /api/deposits/:id/receipt
// @desc    Get deposit receipt details
// @access  Private
router.get('/:id/receipt', authenticate, getDepositReceipt);

module.exports = router;