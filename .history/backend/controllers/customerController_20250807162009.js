const Customer = require('../models/Customer');
const User = require('../models/User');
const Deposit = require('../models/Deposit');

// @desc    Get all customers (role-based filtering)
// @route   GET /api/customers
// @access  Private
const getCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, area, status } = req.query;

    let query = {};

    // Filter by assigned agent for non-admin users
    if (req.user.role !== 'admin') {
      query.assignedAgent = req.user._id;
    }

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { customerId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by area
    if (area) {
      query['address.area'] = { $regex: area, $options: 'i' };
    }

    // Filter by status
    if (status !== undefined) {
      query.isActive = status === 'active';
    }

    const customers = await Customer.find(query)
      .populate('assignedAgent', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Customer.countDocuments(query);

    res.status(200).json({
      status: 'success',
      data: {
        customers,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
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

// @desc    Get single customer
// @route   GET /api/customers/:id
// @access  Private
const getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('assignedAgent', 'name email phone');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Get recent deposits
    const recentDeposits = await Deposit.find({ customerId: customer._id })
      .sort({ date: -1 })
      .limit(5)
      .select('amount date remarks receiptNumber');

    res.status(200).json({
      status: 'success',
      data: {
        customer,
        recentDeposits
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Create new customer
// @route   POST /api/customers
// @access  Private (Admin only)
const createCustomer = async (req, res) => {
  try {
    const {
      customerId,
      name,
      phone,
      address,
      assignedAgent,
      accountType,
      targetAmount
    } = req.body;

    // Check if customerId already exists
    const existingCustomer = await Customer.findOne({ customerId });
    if (existingCustomer) {
      return res.status(400).json({
        status: 'error',
        message: 'Customer ID already exists'
      });
    }

    // Verify assigned agent exists
    const agent = await User.findById(assignedAgent);
    if (!agent || agent.role !== 'agent') {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid agent ID'
      });
    }

    const customer = await Customer.create({
      customerId,
      name,
      phone,
      address,
      assignedAgent,
      accountType: accountType || 'daily',
      targetAmount,
      createdBy: req.user._id
    });

    await customer.populate('assignedAgent', 'name email');

    res.status(201).json({
      status: 'success',
      message: 'Customer created successfully',
      data: {
        customer
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Update customer
// @route   PUT /api/customers/:id
// @access  Private (Admin only)
const updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true
      }
    ).populate('assignedAgent', 'name email');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Customer updated successfully',
      data: {
        customer
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Delete customer
// @route   DELETE /api/customers/:id
// @access  Private (Admin only)
const deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    // Check if customer has deposits
    const depositCount = await Deposit.countDocuments({ customerId: customer._id });
    if (depositCount > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Cannot delete customer with existing deposits. Deactivate instead.'
      });
    }

    await customer.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Customer deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Assign customer to agent
// @route   PUT /api/customers/:id/assign
// @access  Private (Admin only)
const assignCustomerToAgent = async (req, res) => {
  try {
    const { agentId } = req.body;

    // Verify agent exists
    const agent = await User.findById(agentId);
    if (!agent || agent.role !== 'agent') {
      return res.status(400).json({
        status: 'error',
        message: 'Invalid agent ID'
      });
    }

    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { assignedAgent: agentId },
      { new: true }
    ).populate('assignedAgent', 'name email');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Customer assigned successfully',
      data: {
        customer
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

// @desc    Get customers assigned to specific agent
// @route   GET /api/customers/agent/:agentId
// @access  Private (Admin only)
const getAgentCustomers = async (req, res) => {
  try {
    const { agentId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const customers = await Customer.find({ assignedAgent: agentId })
      .populate('assignedAgent', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Customer.countDocuments({ assignedAgent: agentId });

    res.status(200).json({
      status: 'success',
      data: {
        customers,
        pagination: {
          current: parseInt(page),
          pages: Math.ceil(total / limit),
          total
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

module.exports = {
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  assignCustomerToAgent,
  getAgentCustomers
};