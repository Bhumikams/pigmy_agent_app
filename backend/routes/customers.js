const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer
} = require('../controllers/customerController');
const { authenticate } = require('../middleware/auth');

// All customer routes require login
router.use(authenticate);

// /api/customers
router.route('/')
  .get(getAllCustomers)   // GET all customers
  .post(createCustomer);  // POST create customer

// /api/customers/:id
router.route('/:id')
  .get(getCustomer)       // GET single customer
  .put(updateCustomer)    // UPDATE customer
  .delete(deleteCustomer);// SOFT delete (deactivate)

module.exports = router;
