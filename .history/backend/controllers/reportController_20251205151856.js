const Deposit = require('../models/Deposit');
const Customer = require('../models/Customer');

async function getDailyReport(req, res) {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const query = {
      date: { $gte: today, $lt: tomorrow }
    };
    if (req.user.role === 'agent') {
      query.agentId = req.user._id;
    }

    const deposits = await Deposit.find(query);
    const totalAmount = deposits.reduce((s, d) => s + d.amount, 0);
    const totalCommission = deposits.reduce((s, d) => s + d.commission, 0);

    res.status(200).json({
      status: 'success',
      data: {
        totalDeposits: deposits.length,
        totalAmount,
        totalCommission
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
}

async function getMonthlyReport(req, res) {
  try {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const query = {
      date: { $gte: firstDay, $lte: lastDay }
    };
    if (req.user.role === 'agent') {
      query.agentId = req.user._id;
    }

    const deposits = await Deposit.find(query);
    const totalAmount = deposits.reduce((s, d) => s + d.amount, 0);
    const totalCommission = deposits.reduce((s, d) => s + d.commission, 0);

    res.status(200).json({
      status: 'success',
      data: {
        totalDeposits: deposits.length,
        totalAmount,
        totalCommission
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
}

async function getAgentReport(req, res) {
  try {
    const agentId = req.params.agentId || req.user._id;

    const deposits = await Deposit.find({ agentId });
    const customers = await Customer.find({ assignedAgent: agentId, isActive: true });

    const totalAmount = deposits.reduce((s, d) => s + d.amount, 0);
    const totalCommission = deposits.reduce((s, d) => s + d.commission, 0);

    res.status(200).json({
      status: 'success',
      data: {
        totalCustomers: customers.length,
        totalDeposits: deposits.length,
        totalAmount,
        totalCommission
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
}

module.exports = {
  getDailyReport,
  getMonthlyReport,
  getAgentReport
};
