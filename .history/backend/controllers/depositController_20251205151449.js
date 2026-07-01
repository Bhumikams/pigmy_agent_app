const Deposit = require('../models/Deposit');

exports.getAllDeposits = async (req, res) => {
  try {
    const deposits = await Deposit.find().sort({ date: -1 }).limit(10);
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
