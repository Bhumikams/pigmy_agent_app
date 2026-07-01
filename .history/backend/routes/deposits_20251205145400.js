const express = require('express');
const router = express.Router();

// Import Controllers
const {
  createDeposit,
  getDeposits,
  getDepositById,
  getCustomerDeposits,
  getDepositsByDate,
  getAgentDeposits,
  getDepositReceipt,
} = require('../controllers/depositController');

// Import Auth Middleware
const { authenticate, authorize, authorizeCustomerAccess } = require('../middleware/auth');

/* ============================================================
   DEPOSIT ROUTES
   Routes prefixed with: /api/deposits
============================================================ */

/**
 * @route   POST /
 * @desc    Create new deposit
 * @access  Private (Agent Only)
 */
router.post('/', authenticate, authorize('agent'), createDeposit);

/**
 * @route   GET /
 * @desc    Get all deposits (role-based filter)
 * @access  Private
 */
router.get('/', authenticate, getDeposits);

/**
 * @route   GET /:id
 * @desc    Get a single deposit by its ID
 * @access  Private
 */
router.get('/:id', authenticate, getDepositById);

/**
 * @route   GET /customer/:customerId
 * @desc    Get deposits for a specific customer
 * @access  Private (must be authorized customer or admin)
 */
router.get(
  '/customer/:customerId',
  authenticate,
  authorizeCustomerAccess,
  getCustomerDeposits
);

/**
 * @route   GET /date/:date
 * @desc    Get deposits by date (YYYY-MM-DD)
 * @access  Private
 */
router.get('/date/:date', authenticate, getDepositsByDate);

/**
 * @route   GET /agent/:agentId
 * @desc    Get all deposits made by a specific agent
 * @access  Private
 */
router.get('/agent/:agentId', authenticate, getAgentDeposits);

/**
 * @route   GET /:id/receipt
 * @desc    Get deposit receipt (PDF data / info)
 * @access  Private
 */
router.get('/:id/receipt', authenticate, getDepositReceipt);

module.exports = router;
