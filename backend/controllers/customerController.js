const Customer = require('../models/Customer');

exports.getAllCustomers = async (req, res) => {
  try {
    // Filter by assigned agent if user is agent
    const query = req.user.role === 'agent' 
      ? { assignedAgent: req.user.id, isActive: true }
      : { isActive: true };

    const customers = await Customer.find(query)
      .populate('assignedAgent', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: 'success',
      results: customers.length,
      data: { customers }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.getCustomer = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id)
      .populate('assignedAgent', 'name email phone');

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { customer }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.createCustomer = async (req, res) => {
  try {
    const customerId = `CUST${Date.now().toString().slice(-8)}`;
    
    const customer = await Customer.create({
      ...req.body,
      customerId,
      assignedAgent: req.user.role === 'agent' ? req.user.id : req.body.assignedAgent
    });

    const populatedCustomer = await Customer.findById(customer._id)
      .populate('assignedAgent', 'name email');

    res.status(201).json({
      status: 'success',
      data: { customer: populatedCustomer }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { customer }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const customer = await Customer.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!customer) {
      return res.status(404).json({
        status: 'error',
        message: 'Customer not found'
      });
    }

    res.status(200).json({
      status: 'success',
      message: 'Customer deactivated successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};
