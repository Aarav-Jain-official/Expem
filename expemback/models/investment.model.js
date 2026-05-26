import mongoose from 'mongoose';

const investmentSchema = new mongoose.Schema({
  symbol: { 
    type: String, 
    required: [true, 'Symbol is required'],
    uppercase: true,
    trim: true
  },
  type: { 
    type: String, 
    enum: {
      values: ['stock', 'gold', 'silver'],
      message: '{VALUE} is not a supported investment type'
    },
    required: [true, 'Investment type is required']
  },
  quantity: { 
    type: Number, 
    required: [true, 'Quantity is required'],
    min: [0.01, 'Quantity must be greater than 0']
  },
  purchasePrice: { 
    type: Number, 
    required: [true, 'Purchase price is required'],
    min: [0.01, 'Purchase price must be greater than 0']
  },
  purchaseDate: { 
    type: Date, 
    required: [true, 'Purchase date is required'],
    validate: {
      validator: function(date) {
        return date <= new Date();
      },
      message: 'Purchase date cannot be in the future'
    }
  },
  currentPrice: { 
    type: Number, 
    default: 0,
    min: [0, 'Current price cannot be negative']
  },
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  }
}, {
  timestamps: true
});

const portfolioSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  investments: [investmentSchema],
  totalValue: { 
    type: Number, 
    default: 0,
    min: [0, 'Total value cannot be negative']
  },
  totalGainLoss: { 
    type: Number, 
    default: 0 
  }
}, {
  timestamps: true
});



export default mongoose.model('Portfolio', portfolioSchema);
