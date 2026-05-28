import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  TrendingUp, TrendingDown, DollarSign, PieChart, BarChart3, 
  ArrowUpRight, ArrowDownRight, Activity, Wallet, Target,
  Calendar, Users, Award, AlertCircle, RefreshCw
} from 'lucide-react';
import { useAuth } from '../../hooks/UseAuth.jsx';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
         PieChart as RechartsPieChart, Cell, BarChart, Bar, Legend, 
         Pie} from 'recharts';

const Dashboard = () => {
  const { authToken, logout, user } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [portfolioData, setPortfolioData] = useState(null);
  const [marketData, setMarketData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [liveStockData, setLiveStockData] = useState([]);
  const [stockLoading, setStockLoading] = useState(true);

  // Mock indices data (since your backend focuses on individual stocks)
  const generateIndicesData = () => {
    return [
      { 
        symbol: 'NIFTY', 
        price: '24,315.95', 
        change: '+1.2%', 
        color: 'text-green-400',
        rawPrice: 24315.95,
        rawChange: 1.2 
      },
      { 
        symbol: 'SENSEX', 
        price: '79,986.80', 
        change: '+0.8%', 
        color: 'text-green-400',
        rawPrice: 79986.80,
        rawChange: 0.8 
      },
      { 
        symbol: 'BANKNIFTY', 
        price: '51,735.25', 
        change: '-0.3%', 
        color: 'text-red-400',
        rawPrice: 51735.25,
        rawChange: -0.3 
      }
    ];
  };

  useEffect(() => {
    if (!authToken) {
      navigate('/login');
      return;
    }

    // Initial data fetch
    fetchAllData();

    // Set up intervals for live updates
    const dataInterval = setInterval(fetchAllData, 60000); // Every 1 minute for live data

    return () => {
      clearInterval(dataInterval);
    };
  }, [authToken]);

  // Fetch all data including live portfolio and market data
  const fetchAllData = async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setRefreshing(!showLoader);
    setError('');

    try {
      // Fetch dashboard data
      const dashboardPromise = fetch('https://expem.onrender.com/api/v1/users/dashboard', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      // Fetch live portfolio data
      const portfolioPromise = fetch('https://expem.onrender.com/api/v1/users/investments/', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      // Fetch live market data
      const marketPromise = fetch('https://expem.onrender.com/api/v1/users/investments/market', {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json'
        }
      });

      const [dashboardResponse, portfolioResponse, marketResponse] = await Promise.all([
        dashboardPromise, portfolioPromise, marketPromise
      ]);

      // Handle dashboard data
      if (dashboardResponse.status === 401) {
        logout();
        navigate('/login');
        return;
      }

      if (dashboardResponse.ok) {
        const dashboardResult = await dashboardResponse.json();
        if (dashboardResult.success) {
          setDashboardData(dashboardResult.data);
        }
      }

      // Handle live portfolio data
      if (portfolioResponse.ok) {
        const portfolioResult = await portfolioResponse.json();
        if (portfolioResult.success) {
          setPortfolioData(portfolioResult.data);
          console.log('Live Portfolio Data:', portfolioResult.data);

          // Show warnings if some prices couldn't be updated
          if (portfolioResult.warnings) {
            console.warn('Price update warnings:', portfolioResult.warnings);
          }
        }
      } else {
        console.warn('Portfolio data unavailable');
      }

      // Handle live market data
      if (marketResponse.ok) {
        const marketResult = await marketResponse.json();
        if (marketResult.success) {
          setMarketData(marketResult.data);
          console.log('Live Market Data:', marketResult.data);
        }
      } else {
        console.warn('Market data unavailable');
      }

      // Generate combined stock data for ticker
      const combinedStockData = [];

      // Add indices (mock data)
      combinedStockData.push(...generateIndicesData());

      // Add live market data (Gold, Silver)
      if (marketData?.gold) {
        combinedStockData.push({
          symbol: 'GOLD',
          price: `₹${marketData.gold.toLocaleString()}`,
          change: '+2.1%', // You can calculate this from historical data
          color: 'text-green-400',
          rawPrice: marketData.gold,
          rawChange: 2.1
        });
      }

      if (marketData?.silver) {
        combinedStockData.push({
          symbol: 'SILVER',
          price: `₹${marketData.silver.toLocaleString()}`,
          change: '+1.5%', // You can calculate this from historical data
          color: 'text-green-400',
          rawPrice: marketData.silver,
          rawChange: 1.5
        });
      }

      setLiveStockData(combinedStockData);
      setStockLoading(false);

    } catch (error) {
      setError('Failed to fetch data. Please try again.');
      console.error('Data fetch error:', error);

      // Fallback for stock ticker
      setLiveStockData(generateIndicesData());
      setStockLoading(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Helper functions for data extraction
  const getMonthlyEarnings = () => {
    const { monthlyTrends, transactions } = dashboardData || {};

    if (monthlyTrends && monthlyTrends.length > 0) {
      const latestMonth = monthlyTrends[monthlyTrends.length - 1];
      if (latestMonth?.earnings !== undefined && latestMonth.earnings !== null) {
        return latestMonth.earnings;
      }
    }

    return transactions?.monthlyEarnings || 0;
  };

  const getMonthlyExpenses = () => {
    const { monthlyTrends, transactions } = dashboardData || {};

    if (monthlyTrends && monthlyTrends.length > 0) {
      const latestMonth = monthlyTrends[monthlyTrends.length - 1];
      if (latestMonth?.expenses !== undefined && latestMonth.expenses !== null) {
        return latestMonth.expenses;
      }
    }

    return transactions?.monthlyExpenses || 0;
  };

  // CONSISTENT SAVINGS RATE CALCULATION
  const getSavingsRate = () => {
    const earnings = getMonthlyEarnings();
    const expenses = getMonthlyExpenses();

    console.log('Savings Rate Calculation:', { 
      earnings, 
      expenses, 
      rate: earnings === 0 ? 0 : ((earnings - expenses) / earnings) * 100 
    });

    if (earnings === 0) return 0;
    return ((earnings - expenses) / earnings) * 100;
  };

  const getNetBalance = () => {
    return getMonthlyEarnings() - getMonthlyExpenses();
  };

  // Get live portfolio value from your backend
  const getPortfolioValue = () => {
    return portfolioData?.totalValue || dashboardData?.portfolio?.totalValue || 0;
  };

  const getPortfolioGainLoss = () => {
    if (portfolioData?.totalGainLoss !== undefined) {
      return portfolioData.totalGainLoss;
    }
    return dashboardData?.portfolio?.totalGainLoss || 0;
  };

  // Utility functions
  const formatCurrency = (amount) => {
    const value = Number(amount) || 0;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(value);
  };

  const formatPercentage = (value) => {
    const numValue = Number(value) || 0;
    return `${numValue >= 0 ? '+' : ''}${numValue.toFixed(2)}%`;
  };

  // Chart colors for dark theme
  const DARK_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  // Calculate financial health score using live data
  const calculateFinancialHealthScore = () => {
    const savingsRate = getSavingsRate();
    const netWorth = dashboardData?.summary?.totalNetWorth || 0;
    const portfolioValue = getPortfolioValue();

    let healthScore = 0;
    let factors = [];

    // Savings Rate Factor (0-40 points)
    const savingsPoints = Math.max(0, Math.min(40, savingsRate * 0.8));
    factors.push({ factor: "Savings Rate", score: Math.round(savingsPoints), max: 40 });
    healthScore += savingsPoints;

    // Net Worth Factor (0-30 points)
    const netWorthPoints = netWorth > 100000 ? 30 : netWorth > 50000 ? 20 : netWorth > 0 ? 10 : 0;
    factors.push({ factor: "Net Worth", score: netWorthPoints, max: 30 });
    healthScore += netWorthPoints;

    // Investment Diversification (0-20 points) - Using LIVE portfolio data
    const investmentPoints = portfolioValue > 0 ? 20 : 0;
    factors.push({ factor: "Investments", score: investmentPoints, max: 20 });
    healthScore += investmentPoints;

    // Expense Management (0-10 points)
    const expenseRatio = getMonthlyExpenses() / (getMonthlyEarnings() || 1);
    const expensePoints = expenseRatio < 0.5 ? 10 : expenseRatio < 0.8 ? 7 : expenseRatio < 1 ? 5 : 0;
    factors.push({ factor: "Expense Control", score: expensePoints, max: 10 });
    healthScore += expensePoints;

    // Determine grade
    let grade = "Poor";
    if (healthScore >= 90) grade = "Excellent";
    else if (healthScore >= 75) grade = "Good";
    else if (healthScore >= 60) grade = "Fair";
    else if (healthScore >= 40) grade = "Below Average";

    return {
      score: Math.round(healthScore),
      grade,
      factors,
      savingsRate
    };
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
        </div>

        <div className="text-center relative z-10">
          <div className="relative mb-8">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-amber-400 mx-auto"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border border-amber-400/30 mx-auto"></div>
          </div>
          <p className="text-gray-300 text-lg font-light">Loading your financial dashboard...</p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
            <span className="text-amber-400 text-sm">Fetching live market data...</span>
          </div>
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-amber-500/10 via-blue-500/10 to-amber-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
      </div>
    );
  }

  // Error state
  if (!dashboardData) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
        </div>

        <div className="text-center relative z-10">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <p className="text-gray-300 text-lg mb-4">{error || 'No data available'}</p>
          <button 
            onClick={() => fetchAllData()}
            className="px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-black rounded-xl font-medium hover:from-amber-600 hover:to-yellow-600 transition-all transform hover:scale-105 shadow-lg shadow-amber-500/25"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { transactions, recentActivity, monthlyTrends, summary } = dashboardData;
  const healthData = calculateFinancialHealthScore();

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Live Financial Wallpaper Elements */}

      {/* Animated Stock Ticker with Live and Mock Data */}
      <div className="fixed top-0 left-0 right-0 bg-black/90 backdrop-blur-md border-b border-gray-800/50 z-40 overflow-hidden">
        <div className="animate-scroll whitespace-nowrap py-3 text-sm">
          {stockLoading ? (
            <span className="inline-block mx-8 text-gray-400">Loading market data...</span>
          ) : (
            [...liveStockData, ...liveStockData, ...liveStockData].map((stock, index) => (
              <span key={index} className="inline-block mx-8">
                <span className="text-gray-400">{stock.symbol}</span>
                <span className="mx-2 text-white font-medium">{stock.price}</span>
                <span className={stock.color}>{stock.change}</span>
                {(stock.symbol === 'GOLD' || stock.symbol === 'SILVER') && (
                  <span className="ml-2 text-xs text-green-400">● LIVE</span>
                )}
              </span>
            ))
          )}
        </div>
      </div>

      {/* Floating Financial Data Points */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-float-data opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          >
            <div className="text-xs text-blue-400 font-mono">
              {Math.random() > 0.5 ? `₹${(Math.random() * 1000).toFixed(0)}` : `${(Math.random() * 100).toFixed(1)}%`}
            </div>
          </div>
        ))}
      </div>

      {/* Particle System */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-green-400 rounded-full animate-particle-rise opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              bottom: '0px',
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-30 pt-16">
        <div className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 backdrop-blur-md border-b border-gray-700/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-light text-white mb-2">Financial Dashboard</h1>
                <p className="text-gray-300">
                  Welcome back, <span className="text-amber-400 font-medium">{user?.fullName || user?.email || 'Investor'}</span>! 
                  Here's your financial overview.
                </p>
                {/* Live Market Indicator */}
                <div className="inline-flex items-center space-x-2 mt-4 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-green-400 text-sm">Markets are LIVE</span>
                  {liveStockData.length > 0 && (
                    <span className="text-white text-sm font-mono">
                      NIFTY {liveStockData.find(s => s.symbol === 'NIFTY')?.price || 'Loading...'}
                    </span>
                  )}
                  {marketData && (
                    <span className="text-amber-400 text-sm font-mono ml-4">
                      GOLD ₹{marketData.gold?.toLocaleString() || 'N/A'}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex space-x-4">
                <button
                  onClick={() => fetchAllData(false)}
                  disabled={refreshing}
                  className={`flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg shadow-blue-600/25 ${
                    refreshing ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative z-20">
        {/* Quick Navigation */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { route: '/invest', icon: TrendingUp, title: 'Investments', desc: 'Manage Portfolio', color: 'blue' },
              { route: '/earn', icon: ArrowUpRight, title: 'Earnings', desc: 'Track Income', color: 'green' },
              { route: '/expense', icon: ArrowDownRight, title: 'Expenses', desc: 'Monitor Spending', color: 'red' },
              { route: '/transact', icon: Activity, title: 'Transactions', desc: 'All Activity', color: 'purple' }
            ].map((item, index) => (
              <button
                key={index}
                onClick={() => navigate(item.route)}
                className="group p-6 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 hover:border-blue-500/50 transition-all duration-300 hover:transform hover:scale-105"
              >
                <div className="flex items-center">
                  <div className={`p-3 bg-${item.color}-500/20 rounded-xl group-hover:bg-${item.color}-500/30 transition-colors`}>
                    <item.icon className={`w-6 h-6 text-${item.color}-400`} />
                  </div>
                  <div className="ml-4 text-left">
                    <h3 className="text-lg font-medium text-white">{item.title}</h3>
                    <p className="text-gray-400 text-sm">{item.desc}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics - Using Live Portfolio Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { 
              title: 'Net Worth', 
              value: formatCurrency(summary?.totalNetWorth || 0), 
              icon: Wallet, 
              color: 'blue' 
            },
            { 
              title: 'Portfolio Value', 
              value: formatCurrency(getPortfolioValue()), 
              icon: TrendingUp, 
              color: 'green',
              change: getPortfolioValue() > 0 ? 
                formatPercentage((getPortfolioGainLoss() / getPortfolioValue()) * 100) : null,
              changeColor: getPortfolioGainLoss() >= 0 ? 'text-green-400' : 'text-red-400',
              liveData: portfolioData !== null
            },
            { 
              title: 'Monthly Income', 
              value: formatCurrency(getMonthlyEarnings()), 
              icon: ArrowUpRight, 
              color: 'emerald' 
            },
            { 
              title: 'Monthly Expenses', 
              value: formatCurrency(getMonthlyExpenses()), 
              icon: ArrowDownRight, 
              color: 'red' 
            }
          ].map((metric, index) => (
            <div key={index} className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6 relative overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br from-${metric.color}-500/10 to-transparent`}></div>
              <div className="relative z-10">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-medium text-gray-400">{metric.title}</p>
                      {metric.liveData && (
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                      )}
                    </div>
                    <p className="text-3xl font-light text-white mt-1">{metric.value}</p>
                    {metric.change && (
                      <p className={`text-sm mt-1 ${metric.changeColor}`}>{metric.change}</p>
                    )}
                  </div>
                  <div className={`p-3 bg-${metric.color}-500/20 rounded-xl`}>
                    <metric.icon className={`w-6 h-6 text-${metric.color}-400`} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Three Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Financial Health Score */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
            <h3 className="text-lg font-medium text-white mb-4">Financial Health Score</h3>
            <div className="text-center">
              <div className="relative w-32 h-32 mx-auto mb-4">
                <div className="w-full h-full bg-gray-800 rounded-full"></div>
                <div 
                  className="absolute inset-0 rounded-full transition-all duration-1000"
                  style={{
                    background: `conic-gradient(from 0deg, 
                      ${healthData.score >= 75 ? '#10B981' : healthData.score >= 50 ? '#F59E0B' : '#EF4444'} 0deg, 
                      ${healthData.score >= 75 ? '#3B82F6' : healthData.score >= 50 ? '#10B981' : '#F59E0B'} ${healthData.score * 3.6}deg, 
                      #374151 ${healthData.score * 3.6}deg)`
                  }}
                ></div>
                <div className="absolute inset-4 bg-gray-900 rounded-full flex items-center justify-center border border-gray-700">
                  <span className="text-2xl font-light text-white">{healthData.score}</span>
                </div>
              </div>
              <p className={`text-lg font-medium mb-4 ${
                healthData.score >= 75 ? 'text-green-400' : 
                healthData.score >= 50 ? 'text-amber-400' : 'text-red-400'
              }`}>
                {healthData.grade}
              </p>

              {/* Factor Breakdown */}
              <div className="space-y-3 text-left">
                {healthData.factors.map((factor, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-gray-400 text-sm">{factor.factor}</span>
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white text-sm">{factor.score}/{factor.max}</span>
                      <div className="w-16 bg-gray-700 rounded-full h-1.5">
                        <div 
                          className={`h-1.5 rounded-full transition-all duration-500 ${
                            factor.score / factor.max >= 0.8 ? 'bg-green-400' :
                            factor.score / factor.max >= 0.6 ? 'bg-amber-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${(factor.score / factor.max) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Savings Rate Display */}
                <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-blue-400 font-medium text-sm">Current Savings Rate</span>
                    <span className="text-blue-400 font-bold">
                      {formatPercentage(healthData.savingsRate)}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-gray-400">
                    {healthData.savingsRate >= 20 ? "Excellent savings habit!" :
                     healthData.savingsRate >= 10 ? "Good savings rate" :
                     healthData.savingsRate >= 0 ? "Room for improvement" : "Consider budgeting"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Asset Allocation - Using Live Portfolio Data */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-white">Asset Allocation</h3>
              {portfolioData && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400">LIVE</span>
                </div>
              )}
            </div>
            {portfolioData?.investments && portfolioData.investments.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={portfolioData.investments.map((inv, index) => ({
                        name: `${inv.symbol} (${inv.type})`,
                        value: inv.currentPrice * inv.quantity
                      }))}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                    >
                      {portfolioData.investments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={DARK_COLORS[index % DARK_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)} 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151', 
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 text-gray-500">
                <div className="text-center">
                  <PieChart className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>No investment data available</p>
                  <button 
                    onClick={() => navigate('/invest')}
                    className="mt-2 text-blue-400 hover:text-blue-300 text-sm"
                  >
                    Add your first investment →
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Performance Stats - Using Live Data */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
            <h3 className="text-lg font-medium text-white mb-4">Performance</h3>
            <div className="space-y-4">
              {portfolioData?.investments && portfolioData.investments.length > 0 ? (
                <>
                  {/* Best Performer */}
                  {(() => {
                    const bestPerformer = portfolioData.investments.reduce((best, inv) => {
                      const gain = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
                      const bestGain = best ? ((best.currentPrice - best.purchasePrice) / best.purchasePrice) * 100 : -Infinity;
                      return gain > bestGain ? inv : best;
                    }, null);

                    if (bestPerformer) {
                      const gain = ((bestPerformer.currentPrice - bestPerformer.purchasePrice) / bestPerformer.purchasePrice) * 100;
                      return (
                        <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-gray-400">Best Performer</p>
                            <p className="text-lg font-medium text-green-400">{bestPerformer.symbol}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-medium text-green-400">
                              {formatPercentage(gain)}
                            </p>
                            <TrendingUp className="w-4 h-4 text-green-400 ml-auto" />
                          </div>
                        </div>
                      );
                    }
                  })()}

                  {/* Worst Performer */}
                  {(() => {
                    const worstPerformer = portfolioData.investments.reduce((worst, inv) => {
                      const gain = ((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100;
                      const worstGain = worst ? ((worst.currentPrice - worst.purchasePrice) / worst.purchasePrice) * 100 : Infinity;
                      return gain < worstGain ? inv : worst;
                    }, null);

                    if (worstPerformer) {
                      const gain = ((worstPerformer.currentPrice - worstPerformer.purchasePrice) / worstPerformer.purchasePrice) * 100;
                      return (
                        <div className="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                          <div>
                            <p className="text-sm font-medium text-gray-400">Needs Attention</p>
                            <p className="text-lg font-medium text-red-400">{worstPerformer.symbol}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-medium text-red-400">
                              {formatPercentage(gain)}
                            </p>
                            <TrendingDown className="w-4 h-4 text-red-400 ml-auto" />
                          </div>
                        </div>
                      );
                    }
                  })()}
                </>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No investments to analyze</p>
                </div>
              )}

              {/* Savings Rate - SAME as Health Score */}
              <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-400">Savings Rate</span>
                  <span className="text-lg font-medium text-blue-400">
                    {formatPercentage(getSavingsRate())}
                  </span>
                </div>
                <div className="mt-2 bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-400 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.max(0, Math.min(100, Math.abs(getSavingsRate())))}%` 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Monthly Trends Chart */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
            <h3 className="text-lg font-medium text-white mb-4">Monthly Trends</h3>
            {monthlyTrends && monthlyTrends.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" tick={{ fill: '#9CA3AF' }} />
                    <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`} tick={{ fill: '#9CA3AF' }} />
                    <Tooltip 
                      formatter={(value) => formatCurrency(value)} 
                      contentStyle={{ 
                        backgroundColor: '#1F2937', 
                        border: '1px solid #374151', 
                        borderRadius: '8px',
                        color: '#fff'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="earnings" stroke="#10B981" strokeWidth={3} name="Income" />
                    <Line type="monotone" dataKey="expenses" stroke="#EF4444" strokeWidth={3} name="Expenses" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex items-center justify-center h-80 text-gray-500">
                <p>No trend data available</p>
              </div>
            )}
          </div>

          {/* Live Portfolio Summary */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-white">Portfolio Summary</h3>
              {portfolioData && (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-xs text-green-400">LIVE PRICES</span>
                </div>
              )}
            </div>
            <div className="space-y-6">
              {/* Portfolio Value */}
              <div className="p-4 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-400">Total Portfolio Value</span>
                  <span className="text-lg font-medium text-white">
                    {formatCurrency(getPortfolioValue())}
                  </span>
                </div>
                {getPortfolioValue() > 0 && (
                  <div className="mt-2 flex justify-between items-center">
                    <span className="text-xs text-gray-500">Total Gain/Loss</span>
                    <span className={`text-sm font-medium ${getPortfolioGainLoss() >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {formatCurrency(getPortfolioGainLoss())}
                    </span>
                  </div>
                )}
              </div>

              {/* Investment Count */}
              {portfolioData?.investments && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-400">Active Investments</span>
                    <span className="text-sm font-medium text-blue-400">
                      {portfolioData.investments.length} items
                    </span>
                  </div>
                  <div className="space-y-2">
                    {portfolioData.investments.slice(0, 3).map((inv, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-800/50 rounded-lg">
                        <div>
                          <span className="text-sm text-white font-medium">{inv.symbol}</span>
                          <span className="text-xs text-gray-400 ml-2">({inv.type})</span>
                        </div>
                        <div className="text-right">
                          <div className="text-sm text-white">{formatCurrency(inv.currentPrice * inv.quantity)}</div>
                          <div className={`text-xs ${
                            inv.currentPrice > inv.purchasePrice ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {formatPercentage(((inv.currentPrice - inv.purchasePrice) / inv.purchasePrice) * 100)}
                          </div>
                        </div>
                      </div>
                    ))}
                    {portfolioData.investments.length > 3 && (
                      <div className="text-center">
                        <button 
                          onClick={() => navigate('/invest')}
                          className="text-blue-400 hover:text-blue-300 text-sm"
                        >
                          View all {portfolioData.investments.length} investments →
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Net Balance */}
              <div className="pt-4 border-t border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-400">Monthly Net Balance</span>
                  <span className={`text-lg font-medium ${getNetBalance() >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {formatCurrency(getNetBalance())}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md rounded-2xl border border-gray-700/50 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-medium text-white">Recent Activity</h3>
            
          </div>
          {recentActivity && recentActivity.length > 0 ? (
            <div className="space-y-4">
              {recentActivity.slice(0, 6).map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-gray-800/50 border border-gray-700/50 rounded-lg hover:bg-gray-800/70 transition-colors">
                  <div className="flex items-center">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      activity.type === 'credit' ? 'bg-green-500/20 border border-green-500/30' : 
                      activity.type === 'debit' ? 'bg-red-500/20 border border-red-500/30' : 'bg-blue-500/20 border border-blue-500/30'
                    }`}>
                      {activity.type === 'credit' ? (
                        <ArrowUpRight className="w-5 h-5 text-green-400" />
                      ) : activity.type === 'debit' ? (
                        <ArrowDownRight className="w-5 h-5 text-red-400" />
                      ) : (
                        <TrendingUp className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-white">
                        {activity.description || 'Transaction'}
                      </p>
                      <p className="text-xs text-gray-400">
                        {activity.date ? new Date(activity.date).toLocaleDateString() : 'N/A'}
                        {activity.category && ` • ${activity.category}`}
                      </p>
                    </div>
                  </div>
                  <div className={`text-sm font-medium ${
                    activity.type === 'credit' ? 'text-green-400' : 
                    activity.type === 'debit' ? 'text-red-400' : 'text-blue-400'
                  }`}>
                    {activity.type === 'debit' ? '-' : '+'}
                    {formatCurrency(activity.amount || 0)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-center py-12 text-gray-500">
              <p>No recent activity available</p>
            </div>
          )}
        </div>
      </div>

      {/* Background Glows */}
      <div className="fixed top-1/4 left-1/4 w-64 h-64 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-full blur-3xl pointer-events-none animate-float-glow"></div>
      <div className="fixed bottom-1/4 right-1/4 w-48 h-48 bg-gradient-to-r from-green-500/5 to-emerald-500/5 rounded-full blur-3xl pointer-events-none animate-float-glow-reverse"></div>
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-amber-500/3 via-yellow-400/3 to-amber-500/3 rounded-full blur-3xl pointer-events-none animate-pulse-slow"></div>

      <style jsx>{`
        @keyframes scroll {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }

        @keyframes float-data {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.2; }
          50% { transform: translateY(-20px) translateX(10px); opacity: 0.8; }
        }

        @keyframes particle-rise {
          0% { transform: translateY(0px); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }

        @keyframes float-glow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(-10px) translateX(5px); }
          66% { transform: translateY(5px) translateX(-3px); }
        }

        @keyframes float-glow-reverse {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(5px) translateX(-5px); }
          66% { transform: translateY(-10px) translateX(3px); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.03; transform: scale(1); }
          50% { opacity: 0.06; transform: scale(1.05); }
        }

        .animate-scroll { animation: scroll 30s linear infinite; }
        .animate-float-data { animation: float-data 15s ease-in-out infinite; }
        .animate-particle-rise { animation: particle-rise 15s linear infinite; }
        .animate-float-glow { animation: float-glow 12s ease-in-out infinite; }
        .animate-float-glow-reverse { animation: float-glow-reverse 14s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default Dashboard;