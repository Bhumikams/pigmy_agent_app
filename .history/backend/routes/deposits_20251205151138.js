const express = require('express');
const router = express.Router();
const {
  getAllDeposits,
  getDeposit,
  createDeposit,
  getCustomerDeposits
} = require('../controllers/depositController');
const { authenticate, authorize } = require('../middleware/auth');

// All deposit routes require login
router.use(authenticate);

// /api/deposits
router.route('/')
  .get(getAllDeposits)                 // list deposits (filtered by role in controller)
  .post(authorize('agent', 'admin'),   // only agent/admin can create
        createDeposit);

// /api/deposits/:id
router.get('/:id', getDeposit);

// /api/deposits/customer/:customerId
router.get('/customer/:customerId', getCustomerDeposits);

module.exports = router;
