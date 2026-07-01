const express = require('express');
const router = express.Router();
const {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  assignCustomerToAgent,
  getAgentCustomers
} = require('../controllers/customerController');
const { authenticate, authorize, authorizeCustomerAccess } = require('../middleware/auth');

// @route   GET /api/customers
// @desc    Get all customers (filtered by role)
// @access  Private
router.get('/', authenticate, getCustomers);

// @route   GET /api/customers/agent/:agentId
// @desc    Get customers assigned to a specific agent
// @access  Private (Admin only)
router.get('/agent/:agentId', authenticate, authorize('admin'), getAgentCustomers);

// @route   GET /api/customers/:id
// @desc    Get single customer
// @access  Private
router.get('/:id', authenticate, authorizeCustomerAccess, getCustomer);

// @route   POST /api/customers
// @desc    Create new customer
// @access  Private (Admin only)
router.post('/', authenticate, authorize('admin'), createCustomer);

// @route   PUT /api/customers/:id
// @desc    Update customer
// @access  Private (Admin only)
router.put('/:id', authenticate, authorize('admin'), updateCustomer);

// @route   DELETE /api/customers/:id
// @desc    Delete customer
// @access  Private (Admin only)
router.delete('/:id', authenticate, authorize('admin'), deleteCustomer);

// @route   PUT /api/customers/:id/assign
// @desc    Assign customer to agent
// @access  Private (Admin only)
router.put('/:id/assign', authenticate, authorize('admin'), assignCustomerToAgent);

module.exports = router;