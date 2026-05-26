import Portfolio from '../models/investment.model.js';
import { Transaction } from '../models/trasact.model.js'; // Use your actual transaction model name!
import DashboardSummary from '../models/dashboard.model.js';

// Utility: get date one year ago
const oneYearAgo = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return d;
};

const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    // Fetch portfolio and all transactions in parallel
    const [portfolioDoc, transactions] = await Promise.all([
      Portfolio.findOne({ userId }).lean(),
      Transaction.find({ userId, date: { $gte: oneYearAgo() } }).lean()
    ]);

    // Portfolio Metrics
    const portfolioMetrics = buildPortfolioMetrics(portfolioDoc);

    // Transaction Metrics (in sync with charts)
    const transactionMetrics = buildTransactionMetrics(transactions);

    // Financial Health Score
    const financialHealth = calculateFinancialHealth(portfolioMetrics, transactionMetrics);

    // Recent Activity & Monthly Trends
    const recentActivity = getRecentActivity(portfolioDoc, transactions);
    const monthlyTrends = calculateMonthlyTrends(transactions);

    // Update dashboard summary (optional cache/stats)
    await DashboardSummary.findOneAndUpdate(
      { userId },
      { ...portfolioMetrics, ...transactionMetrics, ...financialHealth, lastUpdated: new Date() },
      { upsert: true, new: true }
    );

    // Final response
    res.status(200).json({
      success: true,
      data: {
        portfolio: portfolioMetrics,
        transactions: transactionMetrics,
        financialHealth,
        recentActivity,
        monthlyTrends,
        summary: {
          totalNetWorth: portfolioMetrics.totalValue + transactionMetrics.netBalance,
          portfolioGrowth: portfolioMetrics.totalGainLoss,
          monthlyIncome: transactionMetrics.monthlyEarnings,
          monthlyExpenses: transactionMetrics.monthlyExpenses,
          savingsRate: transactionMetrics.savingsRate
        }
      },
      message: 'Dashboard data fetched successfully'
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
};

// Portfolio metrics builder (fixes allocation)
function buildPortfolioMetrics(doc) {
  if (!doc?.investments?.length) {
    return {
      totalValue: 0,
      totalGainLoss: 0,
      totalInvestments: 0,
      bestPerformer: null,
      worstPerformer: null,
      assetAllocation: {}
    };
  }

  let totalValue = 0, totalCost = 0;
  const allocation = {};
  let best = { gain: -Infinity }, worst = { gain: Infinity };

  doc.investments.forEach(inv => {
    const { currentPrice = 0, purchasePrice = 0, quantity = 0, type = 'unclassified', symbol } = inv;
    const value = currentPrice * quantity, cost = purchasePrice * quantity;
    totalValue += value; totalCost += cost;

    // Normalize type and allocate
    const key = type ? type.toLowerCase() : 'unclassified';
    allocation[key] = (allocation[key] || 0) + value;

    // Calculate gains
    const pctGain = purchasePrice ? ((currentPrice - purchasePrice) / purchasePrice) * 100 : 0;
    if (pctGain > best.gain)  best  = { symbol, gain: pctGain };
    if (pctGain < worst.gain) worst = { symbol, gain: pctGain };
  });

  // Remove zero-value allocation buckets
  Object.keys(allocation).forEach(k => { 
    if (!allocation[k]) delete allocation[k];
  });

  return {
    totalValue,
    totalGainLoss: totalValue - totalCost,
    totalInvestments: doc.investments.length,
    bestPerformer: best.gain === -Infinity ? null : best,
    worstPerformer: worst.gain === Infinity ? null : worst,
    assetAllocation: allocation
  };
}

// Transaction metrics builder (timing and category logic in sync with chart)
function buildTransactionMetrics(transactions) {
  if (!transactions.length) {
    return {
      totalEarnings: 0,
      totalExpenses: 0,
      netBalance: 0,
      monthlyEarnings: 0,
      monthlyExpenses: 0,
      savingsRate: 0,
      topEarningCategory: null,
      topExpenseCategory: null
    };
  }

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  let totalEarnings = 0, totalExpenses = 0,
      monthlyEarnings = 0, monthlyExpenses = 0;
  const earningCategories = {}, expenseCategories = {};

  transactions.forEach(tran => {
    const date = new Date(tran.date);
    const isThisMonth = date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    const amt = tran.amount || 0;
    const cat = tran.category || 'other';

    if (tran.type === 'credit') {
      totalEarnings += amt;
      if (isThisMonth) monthlyEarnings += amt;
      earningCategories[cat] = (earningCategories[cat] || 0) + amt;
    } else {
      totalExpenses += amt;
      if (isThisMonth) monthlyExpenses += amt;
      expenseCategories[cat] = (expenseCategories[cat] || 0) + amt;
    }
  });

  // Top categories
  const topCategory = obj => Object.entries(obj).sort(([,a],[,b]) => b-a)[0];
  const topEarningCategory = topCategory(earningCategories);
  const topExpenseCategory = topCategory(expenseCategories);

  // Savings rate for month
  const savingsRate = monthlyEarnings > 0 ? ((monthlyEarnings - monthlyExpenses) / monthlyEarnings * 100) : 0;

  return {
    totalEarnings,
    totalExpenses,
    netBalance: totalEarnings - totalExpenses,
    monthlyEarnings,
    monthlyExpenses,
    savingsRate: +savingsRate.toFixed(2),
    topEarningCategory: topEarningCategory ? { category: topEarningCategory[0], amount: topEarningCategory[1] } : null,
    topExpenseCategory: topExpenseCategory ? { category: topExpenseCategory[0], amount: topExpenseCategory[1] } : null
  };
}

// Health scoring logic
function calculateFinancialHealth(portfolio, transactions) {
  let score = 0, factors = [];

  // Diversification scoring
  const diversify = Math.min(Object.keys(portfolio.assetAllocation).length * 7, 20);
  score += diversify;
  factors.push({ factor: 'Portfolio Diversification', score: diversify, max: 20 });

  // Growth scoring
  const growthScore = portfolio.totalGainLoss > 0 ? 25 : 0;
  score += growthScore;
  factors.push({ factor: 'Portfolio Growth', score: growthScore, max: 25 });

  // Savings scoring
  const savingsScore = Math.min(Math.max(transactions.savingsRate, 0), 30);
  score += savingsScore;
  factors.push({ factor: 'Savings Rate', score: savingsScore, max: 30 });

  // Balance scoring
  const balanceScore = transactions.netBalance > 0 ? 25 : 0;
  score += balanceScore;
  factors.push({ factor: 'Net Balance', score: balanceScore, max: 25 });

  return {
    score: Math.round(score),
    grade: score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Fair' : 'Needs Improvement',
    factors
  };
}

// Aggregate recent activity for dashboard
function getRecentActivity(portfolio, transactions) {
  const acts = [];

  // Recent investments
  if (portfolio?.investments?.length) {
    portfolio.investments
      .sort((a, b) => new Date(b.lastUpdated) - new Date(a.lastUpdated))
      .slice(0, 3)
      .forEach(inv => acts.push({
        type: 'investment',
        description: `Updated ${inv.symbol} price`,
        amount: inv.currentPrice * inv.quantity,
        date: inv.lastUpdated
      }));
  }
  // Recent transactions
  transactions
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5)
    .forEach(tran => acts.push({
      type: tran.type,
      description: tran.description,
      amount: tran.amount,
      date: tran.date,
      category: tran.category
    }));

  return acts.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);
}

// Monthly chart data builder
function calculateMonthlyTrends(transactions) {
  if (!transactions || transactions.length === 0) return [];
  const monthlyData = {};
  transactions.forEach(tran => {
    const date = new Date(tran.date);
    const key = `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2, '0')}`;
    if (!monthlyData[key]) monthlyData[key] = { month: key, earnings: 0, expenses: 0 };
    if (tran.type === 'credit') {
      monthlyData[key].earnings += tran.amount;
    } else {
      monthlyData[key].expenses += tran.amount;
    }
  });
  return Object.values(monthlyData).sort((a, b) => a.month.localeCompare(b.month)).slice(-12);
}


// Export the route
export default { getDashboardData };
