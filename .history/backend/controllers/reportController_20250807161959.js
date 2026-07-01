const Deposit = require('../models/Deposit');
const Customer = require('../models/Customer');
const User = require('../models/User');
const mongoose = require('mongoose');

// @desc    Get agent earnings summary
// @route   GET /api/reports/agent-earnings/:agentId
// @access  Private
const getAgentEarnings = async (req, res) => {
  try {
    const { agentId } = req.params;
    const { startDate, endDate, period = 'monthly' } = req.query;

    // Check access rights
    if (req.user.role !== 'admin' && req.user._id.toString() !== agentId) {
      return res.status(403).json({
        status: 'error',
        message: 'Access denied'
      });
    }

    // Build date filter
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    } else {
      // Default to current month if no dates provided
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      dateFilter.date = { $gte: startOfMonth, $lte: endOfMonth };
    }

    // Get earnings data
    const earningsData = await Deposit.aggregate([
      {
        $match: {
          agentId: new mongoose.Types.ObjectId(agentId),
          ...dateFilter
        }
      },
      {
        $group: {
          _id: null,
          totalCollection: { $sum: '$amount' },
          totalCommission: { $sum: '$commission' },
          totalDeposits: { $sum: 1 },
          avgDepositAmount: { $avg: '$amount' }
        }
      }
    ]);

    // Get unique customers served
    const uniqueCustomers = await Deposit.distinct('customerId', {
      agentId: new mongoose.Types.ObjectId(agentId),
      ...dateFilter
    });

    const summary = earningsData.length > 0 ? earningsData[0] : {
      totalCollection: 0,
      totalCommission: 0,
      totalDeposits: 0,
      avgDepositAmount: 0
    };

    res.status(200).json({
      status: 'success',
      data: {
        summary: {
          ...summary,
          uniqueCustomers: uniqueCustomers.length
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Get total collection summary (admin only)
// @route   GET /api/reports/total-collection
// @access  Private (Admin only)
const getTotalCollection = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date filter
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    }

    // Overall summary
    const overallSummary = await Deposit.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: null,
          totalCollection: { $sum: '$amount' },
          totalCommission: { $sum: '$commission' },
          totalDeposits: { $sum: 1 },
          avgDepositAmount: { $avg: '$amount' }
        }
      }
    ]);

    const summary = overallSummary.length > 0 ? overallSummary[0] : {
      totalCollection: 0,
      totalCommission: 0,
      totalDeposits: 0,
      avgDepositAmount: 0
    };

    res.status(200).json({
      status: 'success',
      data: {
        summary
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Get daily collection report
// @route   GET /api/reports/daily
// @access  Private
const getDailyReport = async (req, res) => {
  try {
    const { date = new Date().toISOString().split('T')[0] } = req.query;
    const targetDate = new Date(date);
    const nextDate = new Date(targetDate);
    nextDate.setDate(nextDate.getDate() + 1);

    let matchFilter = {
      date: {
        $gte: targetDate,
        $lt: nextDate
      }
    };

    // Filter by agent for non-admin users
    if (req.user.role !== 'admin') {
      matchFilter.agentId = req.user._id;
    }

    // Daily summary
    const dailySummary = await Deposit.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: null,
          totalCollection: { $sum: '$amount' },
          totalCommission: { $sum: '$commission' },
          totalDeposits: { $sum: 1 },
          uniqueCustomers: { $addToSet: '$customerId' }
        }
      }
    ]);

    const summary = dailySummary.length > 0 ? {
      ...dailySummary[0],
      uniqueCustomers: dailySummary[0].uniqueCustomers.length
    } : {
      totalCollection: 0,
      totalCommission: 0,
      totalDeposits: 0,
      uniqueCustomers: 0
    };

    res.status(200).json({
      status: 'success',
      data: {
        date: targetDate.toDateString(),
        summary
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Get collection summary with date range
// @route   GET /api/reports/collection-summary
// @access  Private
const getCollectionSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to last 30 days if no dates provided
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.date = {};
      if (startDate) dateFilter.date.$gte = new Date(startDate);
      if (endDate) dateFilter.date.$lte = new Date(endDate);
    } else {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);
      dateFilter.date = { $gte: startDate, $lte: endDate };
    }

    // Filter by agent for non-admin users
    if (req.user.role !== 'admin') {
      dateFilter.agentId = req.user._id;
    }

    const collectionData = await Deposit.aggregate([
      { $match: dateFilter },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' }
          },
          totalAmount: { $sum: '$amount' },
          totalCommission: { $sum: '$commission' },
          depositsCount: { $sum: 1 }
        }
      },
      {
        $sort: { '_id': 1 }
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        collectionData,
        totalRecords: collectionData.length
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Get performance report
// @route   GET /api/reports/performance
// @access  Private (Admin only)
const getPerformanceReport = async (req, res) => {
  try {
    // Get top performing agents
    const topAgents = await Deposit.aggregate([
      {
        $group: {
          _id: '$agentId',
          totalCollection: { $sum: '$amount' },
          totalCommission: { $sum: '$commission' },
          depositsCount: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'agent'
        }
      },
      {
        $unwind: '$agent'
      },
      {
        $project: {
          agentName: '$agent.name',
          agentEmail: '$agent.email',
          totalCollection: 1,
          totalCommission: 1,
          depositsCount: 1
        }
      },
      {
        $sort: { totalCollection: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        topAgents
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

module.exports = {
  getAgentEarnings,
  getTotalCollection,
  getDailyReport,
  getCollectionSummary,
  getPerformanceReport
};