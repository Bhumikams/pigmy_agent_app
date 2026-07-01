const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');
const { authenticate } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticate);

// GET all customers
router.get('/', customerController.getAllCustomers);

// POST new customer
router.post('/', customerController.createCustomer);

// GET single customer by ID
router.get('/:id', customerController.getCustomer);

// PUT update customer
router.put('/:id', customerController.updateCustomer);

// DELETE customer (soft delete)
router.delete('/:id', customerController.deleteCustomer);

module.exports = router;
