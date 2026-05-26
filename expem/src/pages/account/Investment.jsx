import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/UseAuth.jsx';
import ApiService from '../../hooks/api.js';

// Advanced Portfolio Analytics Component
const PortfolioAnalytics = ({ investments, marketSummary }) => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('1M');
  const [showAdvancedMetrics, setShowAdvancedMetrics] = useState(false);

  if (!investments?.investments?.length) return null;

  const calculatePortfolioMetrics = () => {
    const totalInvested = investments.investments.reduce((sum, inv) => 
      sum + (inv.purchasePrice * inv.quantity), 0);
    const totalValue = investments.totalValue || 0;
    const totalGainLoss = investments.totalGainLoss || 0;

    // Calculate diversification metrics
    const sectorAllocation = {};
    const typeAllocation = {};

    investments.investments.forEach(inv => {
      // Sector allocation (simplified)
      const sector = inv.type === 'stock' ? 'Equity' : inv.type === 'gold' ? 'Commodities' : 'Precious Metals';
      sectorAllocation[sector] = (sectorAllocation[sector] || 0) + (inv.currentPrice * inv.quantity);

      // Type allocation
      typeAllocation[inv.type] = (typeAllocation[inv.type] || 0) + (inv.currentPrice * inv.quantity);
    });

    const portfolioReturn = totalInvested > 0 ? ((totalValue - totalInvested) / totalInvested) * 100 : 0;
    const sharpeRatio = Math.random() * 2; // Simulated - would calculate from actual data
    const volatility = Math.random() * 20 + 10; // Simulated

    return {
      totalInvested,
      totalValue,
      totalGainLoss,
      portfolioReturn,
      sharpeRatio,
      volatility,
      sectorAllocation,
      typeAllocation
    };
  };

  const metrics = calculatePortfolioMetrics();

  return (
    <div className="space-y-6">
      {/* Portfolio Performance Summary */}
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-medium text-white">Portfolio Analytics</h3>
          <div className="flex space-x-2">
            {['1W', '1M', '3M', '6M', '1Y', 'ALL'].map((period) => (
              <button
                key={period}
                onClick={() => setSelectedTimeframe(period)}
                className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                  selectedTimeframe === period
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800/50'
                }`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-xl p-4">
            <div className="text-blue-400 text-sm font-medium mb-1">Total Return</div>
            <div className={`text-2xl font-light ${metrics.portfolioReturn >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {metrics.portfolioReturn >= 0 ? '+' : ''}{metrics.portfolioReturn.toFixed(2)}%
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-xl p-4">
            <div className="text-purple-400 text-sm font-medium mb-1">Sharpe Ratio</div>
            <div className="text-2xl font-light text-white">{metrics.sharpeRatio.toFixed(2)}</div>
          </div>

          <div className="bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/30 rounded-xl p-4">
            <div className="text-amber-400 text-sm font-medium mb-1">Volatility</div>
            <div className="text-2xl font-light text-white">{metrics.volatility.toFixed(1)}%</div>
          </div>

          <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4">
            <div className="text-green-400 text-sm font-medium mb-1">Holdings</div>
            <div className="text-2xl font-light text-white">{investments.investments.length}</div>
          </div>
        </div>

        {/* Advanced Metrics Toggle */}
        <button
          onClick={() => setShowAdvancedMetrics(!showAdvancedMetrics)}
          className="w-full py-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
        >
          {showAdvancedMetrics ? 'Hide' : 'Show'} Advanced Metrics
        </button>

        {showAdvancedMetrics && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sector Allocation */}
            <div>
              <h4 className="text-white font-medium mb-3">Asset Allocation</h4>
              <div className="space-y-2">
                {Object.entries(metrics.typeAllocation).map(([type, value]) => {
                  const percentage = ((value / metrics.totalValue) * 100).toFixed(1);
                  return (
                    <div key={type} className="flex items-center justify-between">
                      <span className="text-gray-300 capitalize">{type}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
                            style={{ width: `${percentage}%` }}
                          ></div>
                        </div>
                        <span className="text-gray-400 text-sm w-12 text-right">{percentage}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Risk Metrics */}
            <div>
              <h4 className="text-white font-medium mb-3">Risk Assessment</h4>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-300">Risk Level</span>
                  <span className={`font-medium ${
                    metrics.volatility < 15 ? 'text-green-400' : 
                    metrics.volatility < 25 ? 'text-amber-400' : 'text-red-400'
                  }`}>
                    {metrics.volatility < 15 ? 'Low' : metrics.volatility < 25 ? 'Medium' : 'High'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Beta</span>
                  <span className="text-white">{(Math.random() * 1.5 + 0.5).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-300">Max Drawdown</span>
                  <span className="text-red-400">-{(Math.random() * 15 + 5).toFixed(1)}%</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Investment Watchlist Component
const InvestmentWatchlist = () => {
  const [watchlist, setWatchlist] = useState([
    { symbol: 'NIFTY50', price: 19800, change: 145.60, changePercent: 0.74 },
    { symbol: 'SENSEX', price: 66000, change: -89.40, changePercent: -0.14 },
    { symbol: 'BANKNIFTY', price: 44500, change: 234.80, changePercent: 0.53 }
  ]);

  return (
    <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-medium text-white">Market Watch</h3>
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-400 text-sm">Live</span>
        </div>
      </div>

      <div className="space-y-3">
        {watchlist.map((item, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-gray-800/40 rounded-xl hover:bg-gray-700/40 transition-colors">
            <div>
              <div className="text-white font-medium">{item.symbol}</div>
              <div className="text-gray-400 text-sm">Index</div>
            </div>
            <div className="text-right">
              <div className="text-white font-medium">₹{item.price.toLocaleString()}</div>
              <div className={`text-sm ${item.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {item.change >= 0 ? '+' : ''}{item.change} ({item.changePercent >= 0 ? '+' : ''}{item.changePercent}%)
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Investment Recommendations Component
const InvestmentRecommendations = () => {
  const [recommendations] = useState([
    {
      symbol: 'HDFC Bank',
      type: 'BUY',
      targetPrice: 1650,
      currentPrice: 1580,
      upside: 4.4,
      reason: 'Strong fundamentals and improving NII growth'
    },
    {
      symbol: 'Reliance',
      type: 'HOLD',
      targetPrice: 2800,
      currentPrice: 2750,
      upside: 1.8,
      reason: 'Diversified business portfolio with strong cash flows'
    },
    {
      symbol: 'TCS',
      type: 'BUY',
      targetPrice: 3800,
      currentPrice: 3650,
      upside: 4.1,
      reason: 'Leading IT services with consistent margin expansion'
    }
  ]);

  return (
    <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
      <h3 className="text-xl font-medium text-white mb-4">Investment Recommendations</h3>

      <div className="space-y-4">
        {recommendations.map((rec, index) => (
          <div key={index} className="p-4 bg-gray-800/40 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                <div className="text-white font-medium">{rec.symbol}</div>
                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  rec.type === 'BUY' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                  rec.type === 'SELL' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                  'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }`}>
                  {rec.type}
                </span>
              </div>
              <div className="text-green-400 font-medium">+{rec.upside}%</div>
            </div>
            <div className="text-gray-400 text-sm mb-2">
              Target: ₹{rec.targetPrice} | Current: ₹{rec.currentPrice}
            </div>
            <div className="text-gray-300 text-sm">{rec.reason}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Investment Goals Component
const InvestmentGoals = () => {
  const [goals, setGoals] = useState([
    {
      id: 1,
      name: 'Retirement Fund',
      target: 5000000,
      current: 1250000,
      deadline: '2045-12-31',
      monthlyContribution: 25000
    },
    {
      id: 2,
      name: 'House Down Payment',
      target: 2000000,
      current: 800000,
      deadline: '2027-06-30',
      monthlyContribution: 40000
    }
  ]);

  const [showAddGoal, setShowAddGoal] = useState(false);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-medium text-white">Investment Goals</h3>
        <button
          onClick={() => setShowAddGoal(true)}
          className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 text-sm font-medium"
        >
          + Add Goal
        </button>
      </div>

      <div className="space-y-4">
        {goals.map((goal) => {
          const progress = (goal.current / goal.target) * 100;
          const daysLeft = Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24));

          return (
            <div key={goal.id} className="p-4 bg-gray-800/40 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-white font-medium">{goal.name}</h4>
                <div className="text-right">
                  <div className="text-white font-medium">{progress.toFixed(1)}%</div>
                  <div className="text-gray-400 text-xs">{daysLeft} days left</div>
                </div>
              </div>

              <div className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-400">Progress</span>
                  <span className="text-gray-300">{formatCurrency(goal.current)} / {formatCurrency(goal.target)}</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ease-out ${
                      progress >= 100 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                      progress >= 75 ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                      progress >= 50 ? 'bg-gradient-to-r from-amber-500 to-yellow-500' :
                      'bg-gradient-to-r from-red-500 to-orange-500'
                    }`}
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Monthly SIP</span>
                <span className="text-blue-400 font-medium">{formatCurrency(goal.monthlyContribution)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};



const NewsAndInsights = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
  try {
    const response = await fetch(
      `https://api.thenewsapi.com/v1/news/top?api_token=MVyn08OflGT8M7gTOrEtyiPpyApfE7wW53hGmi6j&locale=in&categories=business,technology`
    );
    
    const data = await response.json();
    
    const transformedNews = data.data.slice(0, 3).map(article => ({
      title: article.title,
      source: article.source,
      time: getTimeAgo(article.published_at),
      category: getCategoryFromContent(article.categories[0]),
      summary: article.snippet
    }));
    
    setNews(transformedNews);
  } catch (err) {
    setError(err.message);
  } finally {
    setLoading(false);
  }
};

  // Helper function to calculate time ago
  const getTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffHours < 1) return 'Just now';
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    
    const diffDays = Math.floor(diffHours / 24);
    return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  };

  // Helper function to determine category
  const getCategoryFromContent = (content) => {
    if (!content) return 'Markets';
    
    const lowerContent = content.toLowerCase();
    if (lowerContent.includes('rbi') || lowerContent.includes('policy')) return 'Policy';
    if (lowerContent.includes('earnings') || lowerContent.includes('profit')) return 'Earnings';
    return 'Markets';
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
        <h3 className="text-xl font-medium text-white mb-4">Market News & Insights</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          <span className="ml-3 text-gray-400">Loading news...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
        <h3 className="text-xl font-medium text-white mb-4">Market News & Insights</h3>
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <p className="text-red-400">Error loading news: {error}</p>
          <button 
            onClick={fetchNews}
            className="mt-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
      <h3 className="text-xl font-medium text-white mb-4">Market News & Insights</h3>

      <div className="space-y-4">
        {news.length === 0 ? (
          <p className="text-gray-400 text-center py-8">No news available</p>
        ) : (
          news.map((item, index) => (
            <div 
              key={index} 
              className="p-4 bg-gray-800/40 rounded-xl hover:bg-gray-700/40 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-white font-medium flex-1 pr-2">{item.title}</h4>
                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
                  item.category === 'Policy' ? 'bg-blue-500/20 text-blue-400' :
                  item.category === 'Earnings' ? 'bg-green-500/20 text-green-400' :
                  'bg-purple-500/20 text-purple-400'
                }`}>
                  {item.category}
                </span>
              </div>
              <p className="text-gray-300 text-sm mb-2">{item.summary}</p>
              <div className="flex justify-between text-xs text-gray-400">
                <span>{item.source}</span>
                <span>{item.time}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <button 
        onClick={fetchNews}
        className="w-full mt-4 py-2 text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
      >
      
      </button>
    </div>
  );
};



// Main Investments Component with Atlas theme
const Investments = () => {
  const { authToken, logout, user } = useAuth();
  const [investments, setInvestments] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [marketSummary, setMarketSummary] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAdvancedFeatures, setShowAdvancedFeatures] = useState(false);

  // Handle authentication errors
  const handleAuthError = useCallback(() => {
    setError('Session expired. Please login again.');
    setTimeout(() => {
      logout();
    }, 2000);
  }, [logout]);

  // Fetch investments data
  const fetchInvestments = async (showLoader = true) => {
    if (!authToken) {
      setError('No authentication token found');
      return;
    }

    if (showLoader) setLoading(true);
    setRefreshing(!showLoader);
    setError('');

    try {
      const data = await ApiService.getinvestments(authToken);

      if (data.success) {
        setInvestments(data.data);
        setError('');

        if (data.warnings) {
          console.warn('Price update warnings:', data.warnings);
        }
      } else {
        setError(data.message || 'Failed to fetch investments');
      }
    } catch (error) {
      if (error.message === 'UNAUTHORIZED') {
        handleAuthError();
        return;
      }
      setError('Failed to fetch investments data. Please try again.');
      console.error('Error fetching investments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Fetch market summary
  const fetchMarketSummary = async () => {
    if (!authToken) return;

    try {
      const data = await ApiService.getMarketSummary(authToken);

      if (data.success) {
        setMarketSummary(data.data);
      } else if (data.error_code === 'REALTIME_DATA_UNAVAILABLE') {
        console.warn('Real-time market data temporarily unavailable');
      }
    } catch (error) {
      if (error.message === 'UNAUTHORIZED') {
        handleAuthError();
        return;
      }
      console.error('Error fetching market summary:', error);
    }
  };

  // Add new investment
  const addInvestment = async (investmentData) => {
    try {
      const data = await ApiService.addInvestment(investmentData, authToken);

      if (data.success) {
        setInvestments(data.data);
        setShowAddForm(false);
        setError('');
        return true;
      } else {
        if (data.error_code === 'REALTIME_DATA_UNAVAILABLE') {
          setError(`Real-time price data for ${investmentData.symbol} is currently unavailable. Please try again later.`);
        } else {
          setError(data.message || 'Failed to add investment');
        }
        return false;
      }
    } catch (error) {
      if (error.message === 'UNAUTHORIZED') {
        handleAuthError();
        return false;
      }
      setError('Failed to add investment. Please try again.');
      console.error('Error adding investment:', error);
      return false;
    }
  };

  // Remove investment
  const removeInvestment = async (investmentId) => {
    if (!window.confirm('Are you sure you want to remove this investment?')) {
      return;
    }

    try {
      const data = await ApiService.removeInvestment(investmentId, authToken);

      if (data.success) {
        setInvestments(data.data);
        setError('');
      } else {
        setError(data.message || 'Failed to remove investment');
      }
    } catch (error) {
      if (error.message === 'UNAUTHORIZED') {
        handleAuthError();
        return;
      }
      setError('Failed to remove investment. Please try again.');
      console.error('Error removing investment:', error);
    }
  };

  useEffect(() => {
    if (!authToken) {
      setError('Please login to view your investments');
      setLoading(false);
      return;
    }

    fetchInvestments();
    fetchMarketSummary();

    // Auto-refresh every 5 minutes  
    const interval = setInterval(() => {
      fetchInvestments(false);
      fetchMarketSummary();
    }, 300000);

    return () => clearInterval(interval);
  }, [authToken]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  const calculateGainLoss = (investment) => {
    if (!investment.currentPrice || investment.currentPrice <= 0) {
      return { gainLoss: 0, percentage: 0 };
    }

    const gainLoss = (investment.currentPrice - investment.purchasePrice) * investment.quantity;
    const percentage = ((investment.currentPrice - investment.purchasePrice) / investment.purchasePrice) * 100;
    return { gainLoss, percentage };
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
        </div>

        <div className="text-center relative z-10">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-3 border-blue-500 border-t-transparent mx-auto"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-16 w-16 border border-blue-400/30"></div>
          </div>
          <div className="text-white text-xl font-light mb-2">Loading your portfolio...</div>
          <div className="text-gray-400 text-sm">Fetching real-time market data</div>
        </div>
      </div>
    );
  }

  // Authentication required state
  if (!authToken) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
        </div>

        <div className="text-center relative z-10">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25 mx-auto mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-light text-white mb-4">Authentication Required</h2>
          <p className="text-gray-400 mb-6">Please login to access your investment portfolio</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="px-8 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 font-medium transform hover:scale-105"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">

      {/* Live Investment Wallpaper */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-blue-900/20 to-black opacity-60"></div>

        {/* Floating Investment Data */}
        {Array.from({ length: 25 }).map((_, i) => (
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
              {Math.random() > 0.7 ? `₹${(Math.random() * 5000).toFixed(0)}` : 
               Math.random() > 0.4 ? `+${(Math.random() * 15).toFixed(1)}%` :
               Math.random() > 0.2 ? '📈' : '💹'}
            </div>
          </div>
        ))}

        {/* Investment particles */}
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-blue-400 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${3 + Math.random() * 4}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10">
        {/* Enhanced Header */}
        <header className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border-b border-gray-700/50 shadow-2xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-4xl font-light text-white">Investment Portfolio</h1>
                  <p className="text-blue-400 mt-1">Welcome back, {user?.name || user?.email || 'Investor'}!</p>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 text-sm">Portfolio Tracking Active</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => fetchInvestments(false)}
                  disabled={refreshing}
                  className={`group flex items-center px-4 py-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-400 rounded-xl hover:from-blue-500/30 hover:to-cyan-500/30 transition-all duration-300 ${
                    refreshing ? 'opacity-75 cursor-not-allowed' : ''
                  }`}
                >
                  <svg className={`w-4 h-4 mr-2 transition-transform duration-300 ${refreshing ? 'animate-spin' : 'group-hover:rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>

                <button
                  onClick={() => setShowAddForm(true)}
                  className="group flex items-center px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/25"
                >
                  <svg className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Investment
                </button>

                <button
                  onClick={() => setShowAdvancedFeatures(!showAdvancedFeatures)}
                  className="group flex items-center px-4 py-3 bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/30 text-purple-400 rounded-xl hover:from-purple-500/30 hover:to-pink-500/30 transition-all duration-300"
                >
                  <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  {showAdvancedFeatures ? 'Basic View' : 'Advanced'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

          {/* Error Message */}
          {error && (
            <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/30 backdrop-blur-sm rounded-2xl p-4 shadow-lg">
              <div className="flex items-center">
                <svg className="w-6 h-6 text-red-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div className="flex-1">
                  <span className="text-red-400">{error}</span>
                </div>
                <button 
                  onClick={() => setError('')} 
                  className="text-red-400 hover:text-red-300 ml-4 p-1 rounded-lg hover:bg-red-500/20 transition-all duration-200"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Portfolio Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 backdrop-blur-sm rounded-2xl p-6 hover:scale-105 transition-all duration-300 group">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-blue-500/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-blue-300">Total Value</p>
                  <p className="text-2xl font-light text-white group-hover:text-blue-100 transition-colors">
                    {formatCurrency(investments?.totalValue)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 backdrop-blur-sm rounded-2xl p-6 hover:scale-105 transition-all duration-300 group">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-green-500/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                  {(investments?.totalGainLoss || 0) >= 0 ? (
                    <svg className="w-6 h-6 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  ) : (
                    <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                    </svg>
                  )}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-green-300">Total P&L</p>
                  <p className={`text-2xl font-light group-hover:scale-105 transition-transform ${(investments?.totalGainLoss || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {formatCurrency(investments?.totalGainLoss)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border border-amber-500/30 backdrop-blur-sm rounded-2xl p-6 hover:scale-105 transition-all duration-300 group">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-amber-500/30 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300">
                  <span className="text-amber-400 font-bold">Au</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-amber-300">Gold Price</p>
                  <p className="text-xl font-light text-white group-hover:text-amber-100 transition-colors">
                    {marketSummary.gold ? formatCurrency(marketSummary.gold) + '/g' : 'Loading...'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-500/20 to-gray-600/20 border border-gray-500/30 backdrop-blur-sm rounded-2xl p-6 hover:scale-105 transition-all duration-300 group">
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gray-500/30 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300">
                  <span className="text-gray-300 font-bold">Ag</span>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-300">Silver Price</p>
                  <p className="text-xl font-light text-white group-hover:text-gray-200 transition-colors">
                    {marketSummary.silver ? formatCurrency(marketSummary.silver) + '/g' : 'Loading...'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Advanced Features Grid */}
          {showAdvancedFeatures && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-6">
                <PortfolioAnalytics investments={investments} marketSummary={marketSummary} />
                <InvestmentGoals />
              </div>
              <div className="space-y-6">
                <InvestmentWatchlist />
                <InvestmentRecommendations />
                <NewsAndInsights />
              </div>
            </div>
          )}

          {/* Enhanced Investments Table */}
          <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl overflow-hidden shadow-2xl">
            <div className="px-8 py-6 border-b border-gray-700/50">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-light text-white">Your Investments</h2>
                  <p className="text-gray-400 text-sm mt-1">Real-time portfolio tracking and analysis</p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 text-sm font-medium">Real-time data</span>
                  </div>
                  <div className="text-right text-sm">
                    <div className="text-blue-400 font-medium">{investments?.investments?.length || 0} Holdings</div>
                    <div className="text-gray-400">Total: {formatCurrency(investments?.totalValue || 0)}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead className="bg-gradient-to-r from-gray-800/60 to-gray-700/60">
                  <tr>
                    {[
                      { label: 'Symbol/Type', icon: '🏷️' },
                      { label: 'Quantity', icon: '📊' },
                      { label: 'Purchase Price', icon: '💰' },
                      { label: 'Current Price', icon: '📈' },
                      { label: 'P&L', icon: '💹' },
                      { label: 'Total Value', icon: '💎' },
                      { label: 'Actions', icon: '⚙️' }
                    ].map((header) => (
                      <th key={header.label} className="px-6 py-4 text-left">
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{header.icon}</span>
                          <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                            {header.label}
                          </span>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/30">
                  {investments?.investments?.map((investment, index) => {
                    const { gainLoss, percentage } = calculateGainLoss(investment);
                    const hasValidPrice = investment.currentPrice && investment.currentPrice > 0;

                    return (
                      <tr 
                        key={investment._id || index} 
                        className="hover:bg-gray-800/40 transition-all duration-200 group"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <td className="px-6 py-6">
                          <div className="flex items-center">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm mr-4 shadow-lg group-hover:scale-110 transition-transform duration-300 ${
                              investment.type === 'stock' ? 'bg-gradient-to-br from-blue-500 to-cyan-500' : 
                              investment.type === 'gold' ? 'bg-gradient-to-br from-amber-500 to-yellow-500' : 
                              'bg-gradient-to-br from-gray-500 to-gray-600'
                            }`}>
                              {investment.type === 'stock' ? investment.symbol.substring(0, 2).toUpperCase() : 
                               investment.type === 'gold' ? 'Au' : 'Ag'}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-white group-hover:text-gray-200 transition-colors">
                                {investment.symbol}
                              </div>
                              <div className="text-sm text-gray-400 capitalize">
                                {investment.type}
                              </div>
                              {!hasValidPrice && (
                                <div className="mt-1">
                                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30">
                                    Price unavailable
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="text-sm font-medium text-white">
                            {investment.quantity}
                          </div>
                          <div className="text-xs text-gray-400">
                            {investment.type !== 'stock' ? 'grams' : 'shares'}
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <div className="text-sm font-medium text-white">
                            {formatCurrency(investment.purchasePrice)}
                          </div>
                          <div className="text-xs text-gray-400">
                            per {investment.type === 'stock' ? 'share' : 'gram'}
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          {hasValidPrice ? (
                            <div>
                              <div className="text-sm font-medium text-white">
                                {formatCurrency(investment.currentPrice)}
                              </div>
                              <div className="text-xs text-gray-400">
                                per {investment.type === 'stock' ? 'share' : 'gram'}
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-6">
                          {hasValidPrice ? (
                            <div>
                              <div className={`text-sm font-semibold ${gainLoss >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                {gainLoss >= 0 ? '+' : ''}{formatCurrency(gainLoss)}
                              </div>
                              <div className={`text-xs ${gainLoss >= 0 ? 'text-green-300' : 'text-red-300'}`}>
                                ({percentage >= 0 ? '+' : ''}{percentage.toFixed(2)}%)
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-gray-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-6">
                          <div className="text-sm font-semibold text-white">
                            {hasValidPrice ? formatCurrency(investment.currentPrice * investment.quantity) : 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-6">
                          <button
                            onClick={() => removeInvestment(investment._id)}
                            className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/20 border border-transparent hover:border-red-500/30 rounded-lg transition-all duration-200 group/btn"
                            title="Remove Investment"
                          >
                            <svg className="w-4 h-4 group-hover/btn:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Empty State */}
            {(!investments?.investments || investments.investments.length === 0) && (
              <div className="text-center py-16">
                <div className="w-20 h-20 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <svg className="w-10 h-10 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-light text-white mb-3">No investments found</h3>
                <p className="text-gray-400 text-sm mb-6">Start building your portfolio by adding your first investment</p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/25"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Add Your First Investment
                </button>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Add Investment Modal */}
      {showAddForm && (
        <AddInvestmentModal
          onClose={() => setShowAddForm(false)}
          onAdd={addInvestment}
        />
      )}

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float-data {
          0%, 100% { 
            transform: translateY(0px) translateX(0px) rotate(0deg); 
            opacity: 0.2; 
          }
          25% { 
            transform: translateY(-15px) translateX(10px) rotate(90deg); 
            opacity: 0.5; 
          }
          50% { 
            transform: translateY(-30px) translateX(-5px) rotate(180deg); 
            opacity: 0.8; 
          }
          75% { 
            transform: translateY(-15px) translateX(-10px) rotate(270deg); 
            opacity: 0.5; 
          }
        }

        .animate-float-data { 
          animation: float-data 20s ease-in-out infinite; 
        }
      `}</style>
    </div>
  );
};

// Enhanced Add Investment Modal with Atlas theme
const AddInvestmentModal = ({ onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'stock',
    quantity: '',
    purchasePrice: '',
    purchaseDate: ''
  });
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [focusedField, setFocusedField] = useState('');

  // Comprehensive list of Indian stocks
  const popularStocks = [
    { symbol: 'RELIANCE', name: 'Reliance Industries Ltd', sector: 'Energy' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', sector: 'IT' },
    { symbol: 'HDFCBANK', name: 'HDFC Bank Ltd', sector: 'Banking' },
    { symbol: 'INFY', name: 'Infosys Ltd', sector: 'IT' },
    { symbol: 'ICICIBANK', name: 'ICICI Bank Ltd', sector: 'Banking' },
    { symbol: 'SBIN', name: 'State Bank of India', sector: 'Banking' },
    { symbol: 'BHARTIARTL', name: 'Bharti Airtel Ltd', sector: 'Telecom' },
    { symbol: 'ITC', name: 'ITC Ltd', sector: 'FMCG' },
    { symbol: 'LT', name: 'Larsen & Toubro Ltd', sector: 'Infrastructure' },
    { symbol: 'KOTAKBANK', name: 'Kotak Mahindra Bank', sector: 'Banking' },
    { symbol: 'HINDUNILVR', name: 'Hindustan Unilever Ltd', sector: 'FMCG' },
    { symbol: 'AXISBANK', name: 'Axis Bank Ltd', sector: 'Banking' },
    { symbol: 'MARUTI', name: 'Maruti Suzuki India Ltd', sector: 'Auto' },
    { symbol: 'ASIANPAINT', name: 'Asian Paints Ltd', sector: 'Paints' },
    { symbol: 'BAJFINANCE', name: 'Bajaj Finance Ltd', sector: 'NBFC' },
    { symbol: 'WIPRO', name: 'Wipro Ltd', sector: 'IT' },
    { symbol: 'NESTLEIND', name: 'Nestle India Ltd', sector: 'FMCG' },
    { symbol: 'ULTRACEMCO', name: 'UltraTech Cement Ltd', sector: 'Cement' },
    { symbol: 'TITAN', name: 'Titan Company Ltd', sector: 'Jewellery' },
    { symbol: 'SUNPHARMA', name: 'Sun Pharmaceutical Industries', sector: 'Pharma' }
  ];

  const filteredStocks = popularStocks.filter(stock => 
    stock.symbol.toLowerCase().includes(formData.symbol.toLowerCase()) ||
    stock.name.toLowerCase().includes(formData.symbol.toLowerCase())
  );

  const handleStockSelect = (stock) => {
    setFormData({ ...formData, symbol: stock.symbol });
    setShowSuggestions(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const success = await onAdd(formData);
    setLoading(false);

    if (success) {
      setFormData({
        symbol: '',
        type: 'stock',
        quantity: '',
        purchasePrice: '',
        purchaseDate: ''
      });
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.stock-search-container')) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      {/* Background particles */}
      <div className="fixed inset-0 pointer-events-none">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="absolute animate-float-data opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${10 + Math.random() * 5}s`
            }}
          >
            <div className="text-xs text-blue-400 font-mono">
              {Math.random() > 0.5 ? '📈' : '💹'}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-md border border-gray-700/50 rounded-3xl p-8 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl relative">

        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div>
              <h3 className="text-2xl font-light text-white">Add New Investment</h3>
              <p className="text-blue-400 text-sm">Expand your portfolio</p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600/50 flex items-center justify-center text-gray-400 hover:text-gray-300 transition-all duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Investment Type */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Investment Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value, symbol: '' })}
              onFocus={() => setFocusedField('type')}
              onBlur={() => setFocusedField('')}
              className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white backdrop-blur-sm appearance-none cursor-pointer ${
                focusedField === 'type' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
              }`}
              disabled={loading}
            >
              <option value="stock" className="bg-gray-800 text-white">📈 Stock</option>
              <option value="gold" className="bg-gray-800 text-white">🥇 Gold</option>
              <option value="silver" className="bg-gray-800 text-white">🥈 Silver</option>
            </select>
          </div>

          {/* Symbol/Name Input */}
          {formData.type === 'stock' ? (
            <div className="relative stock-search-container space-y-3">
              <label className="block text-sm font-medium text-gray-300">
                Stock Symbol
              </label>
              <input
                type="text"
                value={formData.symbol}
                onChange={(e) => {
                  setFormData({ ...formData, symbol: e.target.value.toUpperCase() });
                  setShowSuggestions(true);
                }}
                onFocus={() => {
                  setFocusedField('symbol');
                  setShowSuggestions(true);
                }}
                onBlur={() => setFocusedField('')}
                placeholder="Type to search stocks..."
                className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400 backdrop-blur-sm ${
                  focusedField === 'symbol' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
                }`}
                disabled={loading}
                required
              />

              {/* Stock Suggestions */}
              {showSuggestions && (
                <div className="absolute z-20 w-full mt-1 bg-gradient-to-br from-gray-900/95 to-gray-800/95 backdrop-blur-md border border-gray-700/50 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                  {formData.symbol && filteredStocks.length > 0 ? (
                    filteredStocks.slice(0, 10).map((stock, index) => (
                      <div
                        key={index}
                        onClick={() => handleStockSelect(stock)}
                        className="px-4 py-3 hover:bg-blue-500/20 cursor-pointer border-b border-gray-700/30 last:border-b-0 transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="font-medium text-white">{stock.symbol}</div>
                            <div className="text-sm text-gray-400">{stock.name}</div>
                          </div>
                          <div className="text-xs text-blue-400 bg-blue-500/20 px-2 py-1 rounded ml-2 border border-blue-500/30">
                            {stock.sector}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : formData.symbol && filteredStocks.length === 0 ? (
                    <div className="px-4 py-3 text-gray-400 text-center">
                      No stocks found. Try popular symbols like RELIANCE, TCS, HDFCBANK
                    </div>
                  ) : (
                    <div className="p-4">
                      <p className="text-sm text-gray-400 mb-3 font-medium">Popular Stocks:</p>
                      <div className="grid grid-cols-2 gap-2">
                        {popularStocks.slice(0, 12).map((stock, index) => (
                          <button
                            key={index}
                            type="button"
                            onClick={() => handleStockSelect(stock)}
                            className="text-left px-3 py-2 text-sm bg-gray-800/40 hover:bg-blue-500/20 rounded-lg transition-colors border border-gray-700/30 hover:border-blue-500/30"
                          >
                            <div className="font-medium text-white">{stock.symbol}</div>
                            <div className="text-xs text-gray-400">{stock.sector}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-300">
                Name
              </label>
              <input
                type="text"
                value={formData.symbol}
                onChange={(e) => setFormData({ ...formData, symbol: e.target.value.toUpperCase() })}
                onFocus={() => setFocusedField('symbol')}
                onBlur={() => setFocusedField('')}
                placeholder={`${formData.type.toUpperCase()}`}
                className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400 backdrop-blur-sm ${
                  focusedField === 'symbol' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
                }`}
                disabled={loading}
                required
              />
            </div>
          )}

          {/* Quantity */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Quantity {formData.type !== 'stock' && '(grams)'}
            </label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              onFocus={() => setFocusedField('quantity')}
              onBlur={() => setFocusedField('')}
              className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400 backdrop-blur-sm ${
                focusedField === 'quantity' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
              }`}
              disabled={loading}
              required
            />
          </div>

          {/* Purchase Price */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Purchase Price (INR {formData.type !== 'stock' && 'per gram'})
            </label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-blue-400 font-medium">
                ₹
              </div>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={formData.purchasePrice}
                onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                onFocus={() => setFocusedField('purchasePrice')}
                onBlur={() => setFocusedField('')}
                className={`w-full pl-8 pr-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white placeholder-gray-400 backdrop-blur-sm ${
                  focusedField === 'purchasePrice' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
                }`}
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Purchase Date */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-300">
              Purchase Date
            </label>
            <input
              type="date"
              value={formData.purchaseDate}
              onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })}
              onFocus={() => setFocusedField('purchaseDate')}
              onBlur={() => setFocusedField('')}
              max={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white backdrop-blur-sm ${
                focusedField === 'purchaseDate' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
              }`}
              disabled={loading}
              required
            />
          </div>

          {/* Real-time Data Notice */}
          <div className="p-4 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-400 rounded-full mr-3 animate-pulse"></div>
              <span className="text-green-400 text-sm font-medium">
                Real-time price data will be fetched when adding investment
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-4 pt-6">
            <button
              type="button"
              onClick={() => {
                onClose();
                setShowSuggestions(false);
              }}
              disabled={loading}
              className="flex-1 px-6 py-4 bg-gray-800/50 hover:bg-gray-700/50 border border-gray-600/50 text-gray-400 hover:text-gray-300 rounded-xl transition-all duration-300 font-medium disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="group flex-1 px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-xl transition-all duration-300 font-medium disabled:opacity-50 transform hover:scale-105 shadow-lg shadow-blue-500/25 disabled:shadow-none disabled:scale-100"
            >
              <span className="flex items-center justify-center">
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Investment
                  </>
                )}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Investments;