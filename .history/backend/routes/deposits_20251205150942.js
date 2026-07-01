const express = require('express');
const router = express.Router();
const {
  getAllDeposits,
  getDeposit,
  createDeposit,
  getCustomerDeposits
} = require('../controllers/depositController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

router.route('/')
  .get(getAllDeposits)
  .post(authorize('agent', 'admin'), createDeposit);

router.get('/:id', getDeposit);
router.get('/customer/:customerId', getCustomerDeposits);

module.exports = router;
