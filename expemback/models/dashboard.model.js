import mongoose from 'mongoose';

// Dashboard summary schema to store calculated data
const dashboardSummarySchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  totalPortfolioValue: { type: Number, default: 0 },
  totalGainLoss: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 },
  totalExpenses: { type: Number, default: 0 },
  netWorth: { type: Number, default: 0 },
  monthlyEarnings: { type: Number, default: 0 },
  monthlyExpenses: { type: Number, default: 0 },
  topPerformingStock: { type: String, default: '' },
  lastUpdated: { type: Date, default: Date.now }
}, {
  timestamps: true
});

export default mongoose.model('DashboardSummary', dashboardSummarySchema);
