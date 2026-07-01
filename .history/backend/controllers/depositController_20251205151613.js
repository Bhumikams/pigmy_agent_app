const Deposit = require('../models/Deposit');
const Customer = require('../models/Customer');

// GET /api/deposits  (agent: own deposits, admin: all)
const getAllDeposits = async (req, res) => {
  try {
    const query = req.user.role === 'agent'
      ? { agentId: req.user._id }
      : {};

    const deposits = await Deposit.find(query)
      .populate('customerId', 'name customerId phone')
      .populate('agentId', 'name email')
      .sort({ date: -1 });

    res.status(200).json({
      status: 'success',
      results: deposits.length,
      data: { deposits }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// GET /api/deposits/:id
const getDeposit = async (req, res) => {
  try {
    const deposit = await Deposit.findById(req.params.id)
      .populate('customerId', 'name customerId phone address')
      .populate('agentId', 'name email phone');

    if (!deposit) {
      return res.status(404).json({
        status: 'error',
        message: 'Deposit not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { deposit }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// POST /api/deposits
const createDeposit = async (req, res) => {
  try {
    const { customerId, amount, paymentMethod, remarks, date } = req.body;

    // basic validation
    if (!customerId || !amount) {
      return res.status(400).json({
        status: 'error',
        message: 'customerId and amount are required'
      });
    }

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    const deposit = await Deposit.create({
      customerId,
      agentId: req.user._id,
      amount,
      paymentMethod: paymentMethod || 'cash',
      remarks,
      date: date || new Date()
    });

    await deposit.populate('customerId', 'name customerId phone');
    await deposit.populate('agentId', 'name email');

    res.status(201).json({
      status: 'success',
      data: { deposit }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// GET /api/deposits/customer/:customerId
const getCustomerDeposits = async (req, res) => {
  try {
    const deposits = await Deposit.find({ customerId: req.params.customerId })
      .populate('agentId', 'name')
      .sort({ date: -1 });

    res.status(200).json({
      status: 'success',
      results: deposits.length,
      data: { deposits }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

module.exports = {
  getAllDeposits,
  getDeposit,
  createDeposit,
  getCustomerDeposits
};
