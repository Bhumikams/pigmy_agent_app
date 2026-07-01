const mongoose = require('mongoose');

const depositSchema = new mongoose.Schema({
  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Customer',
    required: [true, 'Customer ID is required']
  },
  agentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Agent ID is required']
  },
  amount: {
    type: Number,
    required: [true, 'Deposit amount is required'],
    min: [1, 'Amount must be at least 1'],
    max: [100000, 'Amount cannot exceed 100,000']
  },
  date: {
    type: Date,
    required: [true, 'Deposit date is required'],
    default: Date.now
  },
  remarks: {
    type: String,
    maxlength: [200, 'Remarks cannot exceed 200 characters'],
    trim: true
  },
  receiptNumber: {
    type: String,
    unique: true,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'cheque', 'online', 'card'],
    default: 'cash'
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'confirmed'
  },
  commission: {
    type: Number,
    default: 0,
    min: [0, 'Commission cannot be negative']
  },
  location: {
    latitude: {
      type: Number,
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    longitude: {
      type: Number,  
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    }
  }
}, {
  timestamps: true
});

// Generate receipt number before saving
depositSchema.pre('save', async function(next) {
  if (!this.receiptNumber) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const count = await this.constructor.countDocuments({
      date: {
        $gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        $lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      }
    });
    this.receiptNumber = `RCP${dateStr}${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Calculate commission before saving
depositSchema.pre('save', async function(next) {
  if (this.isModified('amount') || this.isNew) {
    try {
      const agent = await mongoose.model('User').findById(this.agentId);
      if (agent && agent.commissionRate) {
        this.commission = this.amount * agent.commissionRate;
      }
    } catch (error) {
      console.error('Error calculating commission:', error);
    }
  }
  next();
});

// Update customer balance and last deposit date after save
depositSchema.post('save', async function(doc) {
  try {
    await mongoose.model('Customer').findByIdAndUpdate(
      doc.customerId,
      { 
        $inc: { balance: doc.amount },
        lastDepositDate: doc.date
      }
    );
  } catch (error) {
    console.error('Error updating customer balance:', error);
  }
});

// Index for efficient queries
depositSchema.index({ customerId: 1, date: -1 });
depositSchema.index({ agentId: 1, date: -1 });
depositSchema.index({ date: -1 });
depositSchema.index({ receiptNumber: 1 }, { unique: true });

module.exports = mongoose.model('Deposit', depositSchema);