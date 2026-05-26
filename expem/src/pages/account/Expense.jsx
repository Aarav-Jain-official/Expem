import React, { useState, useEffect } from 'react';
import ExpenseOverview from '../../components/ExOv.jsx';
import ExpenseTable from '../../components/ExTa.jsx';
import ExpenseForm from '../../components/ExFo.jsx';
import ExpenseChart from '../../components/ExCh.jsx';
import DateRangeFilter from '../../components/Datafil.jsx';
import customFetch from '../../hooks/CustomFetch.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/UseAuth.jsx';

const ExpenseDashboard = () => {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  // Authentication and navigation hooks
  const { authToken, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  // Fetch expenses on component mount
  useEffect(() => {
    if (authToken) {
      fetchExpenses();
      fetchSummary();
    }
  }, []); // Removed authToken to prevent re-renders

  const handleAuthError = () => {
    setError('Session expired. Please login again.');
    logout();
    navigate('/login');
  };

  const fetchExpenses = async (params = {}) => {
    if (!authToken) return;

    setLoading(true);
    setError('');

    try {
      // Get ALL transactions first, then filter
      const response = await customFetch('/transact', {}, authToken, handleAuthError);

      if (response) {
        const allTransactions = response.success && response.data ? response.data : 
                               Array.isArray(response) ? response : [];

        // ✅ STRICT FILTERING: Only debit transactions (expenses)
        const expenseCategories = ['food', 'transportation', 'shopping', 'entertainment', 'utilities', 'healthcare', 'other'];

        let filteredExpenses = allTransactions.filter(transaction => {
          const isDebit = transaction.type === 'debit';
          const isExpenseCategory = expenseCategories.includes(transaction.category?.toLowerCase());

          console.log(`Transaction: ${transaction.description} - Type: ${transaction.type}, Category: ${transaction.category}, Include: ${isDebit && isExpenseCategory}`);

          return isDebit && isExpenseCategory;
        });

        // Apply additional date filters if provided
        if (params.startDate) {
          filteredExpenses = filteredExpenses.filter(t => 
            new Date(t.date) >= new Date(params.startDate)
          );
        }

        if (params.endDate) {
          filteredExpenses = filteredExpenses.filter(t => 
            new Date(t.date) <= new Date(params.endDate)
          );
        }

        console.log('🛍️ Final expenses count:', filteredExpenses.length);
        setExpenses(filteredExpenses);
      }
    } catch (error) {
      setError('Failed to fetch expenses: ' + error.message);
      console.error('Error fetching expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!authToken) return;

    try {
      // Get all transactions first
      const response = await customFetch('/transact', {}, authToken, handleAuthError);

      if (response) {
        const allTransactions = response.success && response.data ? response.data : 
                               Array.isArray(response) ? response : [];

        // ✅ Filter for ONLY debit transactions in expense categories
        const expenseCategories = ['food', 'transportation', 'shopping', 'entertainment', 'utilities', 'healthcare', 'other'];
        const expenses = allTransactions.filter(transaction => 
          transaction.type === 'debit' && 
          expenseCategories.includes(transaction.category?.toLowerCase())
        );

        console.log('📊 Summary - All transactions:', allTransactions.length);
        console.log('💸 Summary - Debit expenses:', expenses.length);

        // Create summary
        const summaryData = {
          totalExpenses: expenses.reduce((sum, t) => sum + t.amount, 0),
          summary: expenseCategories.map(category => {
            const categoryExpenses = expenses.filter(t => 
              t.category?.toLowerCase() === category.toLowerCase()
            );
            return {
              _id: category,
              totalAmount: categoryExpenses.reduce((sum, t) => sum + t.amount, 0),
              count: categoryExpenses.length,
              avgAmount: categoryExpenses.length > 0 ? 
                categoryExpenses.reduce((sum, t) => sum + t.amount, 0) / categoryExpenses.length : 0
            };
          }).filter(item => item.count > 0)
        };

        setSummary(summaryData);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleDateRangeFilter = (startDate, endDate) => {
    const params = {};
    if (startDate) params.startDate = startDate;
    if (endDate) params.endDate = endDate;
    fetchExpenses(params);
  };

  const handleExpenseAdded = () => {
    fetchExpenses();
    fetchSummary();
    setShowForm(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Show loading if no auth token
  if (!authToken) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/25 mx-auto mb-4">
            <svg className="w-8 h-8 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h2 className="text-2xl font-light text-white mb-4">Authentication Required</h2>
          <p className="text-gray-400">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black relative overflow-hidden">

      {/* Live Wallpaper Background */}
      <div className="fixed inset-0 pointer-events-none">
        {/* Animated Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-black via-red-900/20 to-black opacity-60"></div>

        {/* Floating Financial Data */}
        {Array.from({ length: 30 }).map((_, i) => (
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
            <div className="text-xs text-red-400 font-mono">
              {Math.random() > 0.7 ? `₹${(Math.random() * 50000).toFixed(0)}` : 
               Math.random() > 0.4 ? `${(Math.random() * 100).toFixed(1)}%` :
               Math.random() > 0.2 ? '💸' : '📉'}
            </div>
          </div>
        ))}

        {/* Particle System */}
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={`particle-${i}`}
            className="absolute w-1 h-1 bg-red-400 rounded-full animate-ping"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${2 + Math.random() * 3}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">

        {/* Enhanced Header */}
        <div className="text-center mb-8 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border border-gray-700/50 text-white p-8 rounded-3xl shadow-2xl relative overflow-hidden">

          {/* Header Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.3)_1px,transparent_1px)] bg-[length:30px_30px]"></div>
          </div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-4 mb-4 md:mb-0">
              <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg shadow-red-500/25">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div className="text-left">
                <h1 className="text-4xl font-light mb-2">Expense Dashboard</h1>
                <p className="text-red-400 font-light">Track and manage your spending</p>
                <div className="flex items-center space-x-2 mt-2">
                  <div className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                  <span className="text-red-300 text-sm">Expense Tracking Active</span>
                </div>
              </div>
            </div>

            {/* Enhanced Navigation */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate('/dashboard')}
                className="group px-4 py-3 bg-gradient-to-r from-pink-500/20 to-rose-500/20 border border-pink-500/30 text-pink-400 rounded-xl hover:from-pink-500/30 hover:to-rose-500/30 hover:text-pink-300 font-medium transition-all duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                  Dashboard
                </span>
              </button>

              <button
                onClick={() => navigate('/transact')}
                className="group px-4 py-3 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 border border-purple-500/30 text-purple-400 rounded-xl hover:from-purple-500/30 hover:to-indigo-500/30 hover:text-purple-300 font-medium transition-all duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  Transactions
                </span>
              </button>

              <button
                onClick={() => navigate('/earn')}
                className="group px-4 py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 text-green-400 rounded-xl hover:from-green-500/30 hover:to-emerald-500/30 hover:text-green-300 font-medium transition-all duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2 group-hover:-rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                  Earnings
                </span>
              </button>

              <button
                onClick={handleLogout}
                className="group px-4 py-3 bg-gradient-to-r from-gray-500/20 to-gray-600/20 border border-gray-500/30 text-gray-400 rounded-xl hover:from-red-500/30 hover:to-red-600/30 hover:text-red-300 hover:border-red-500/30 font-medium transition-all duration-300 backdrop-blur-sm"
              >
                <span className="flex items-center">
                  <svg className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Error Display */}
        {error && (
          <div className="bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/30 backdrop-blur-md text-red-400 px-6 py-4 rounded-2xl mb-6 shadow-lg shadow-red-500/10">
            <div className="flex items-center">
              <svg className="w-6 h-6 text-red-400 mr-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <div className="flex-1">
                <strong className="font-semibold">Error: </strong>
                <span>{error}</span>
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

        {/* Premium Loading Overlay */}
        {loading && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-md border border-gray-700/50 p-8 rounded-3xl shadow-2xl">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <div className="animate-spin rounded-full h-12 w-12 border-3 border-red-500 border-t-transparent"></div>
                  <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border border-red-400/30"></div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-light text-white mb-1">Processing expenses data...</div>
                  <div className="text-sm text-gray-400">Analyzing your spending patterns</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Tabs */}
        <div className="flex border-b border-gray-700/50 mb-8 bg-gradient-to-r from-gray-900/60 to-gray-800/60 backdrop-blur-md rounded-2xl overflow-hidden shadow-xl">
          {[
            { key: 'overview', label: 'Overview', icon: '💸', description: 'Summary & Recent' },
            { key: 'details', label: 'Details', icon: '📋', description: 'All Transactions' },
            { key: 'analytics', label: 'Analytics', icon: '📊', description: 'Charts & Insights' }
          ].map((tab) => (
            <button 
              key={tab.key}
              className={`group flex-1 min-w-0 px-6 py-6 text-center font-medium transition-all duration-300 relative overflow-hidden ${
                activeTab === tab.key
                  ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg shadow-red-500/25'
                  : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800/50'
              }`}
              onClick={() => setActiveTab(tab.key)}
            >
              <div className="relative z-10">
                <div className="flex flex-col items-center space-y-1">
                  <span className={`text-2xl transition-transform duration-300 ${activeTab === tab.key ? 'scale-110' : 'group-hover:scale-105'}`}>
                    {tab.icon}
                  </span>
                  <span className="font-semibold text-sm">{tab.label}</span>
                  <span className="text-xs opacity-75 hidden sm:block">{tab.description}</span>
                </div>
              </div>

              {/* Active tab glow effect */}
              {activeTab === tab.key && (
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 blur-xl"></div>
              )}
            </button>
          ))}
        </div>

        {/* Enhanced Tab Content */}
        <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-md border border-gray-700/30 rounded-2xl shadow-2xl overflow-hidden">
          <div className="p-8">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <ExpenseOverview summary={summary} />
                <DateRangeFilter onFilter={handleDateRangeFilter} />
                <ExpenseTable expenses={expenses} loading={loading} />

                {/* Enhanced Add New Expense Button */}
                <div className="text-center pt-6 border-t border-gray-700/50">
                  <button 
                    className="group px-8 py-4 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg shadow-red-500/25 relative overflow-hidden"
                    onClick={() => setShowForm(true)}
                  >
                    <span className="relative z-10 flex items-center">
                      <svg className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add New Expense
                    </span>

                    {/* Button glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-orange-500/20 blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'details' && (
              <ExpenseTable expenses={expenses} loading={loading} detailed={true} />
            )}

            {activeTab === 'analytics' && (
              <ExpenseChart summary={summary} />
            )}

            {/* Enhanced Refresh Button */}
            <div className="mt-8 text-center pt-6 border-t border-gray-700/50">
              <button
                onClick={() => {
                  fetchExpenses();
                  fetchSummary();
                }}
                disabled={loading}
                className="group px-6 py-3 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 hover:from-blue-500/30 hover:to-cyan-500/30 disabled:from-gray-600/20 disabled:to-gray-700/20 disabled:border-gray-600/30 text-blue-400 hover:text-blue-300 disabled:text-gray-500 rounded-xl font-medium transition-all duration-300 backdrop-blur-sm disabled:cursor-not-allowed"
              >
                <span className="flex items-center">
                  <svg className={`w-4 h-4 mr-2 transition-transform duration-300 ${loading ? 'animate-spin' : 'group-hover:rotate-180'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {loading ? 'Refreshing...' : 'Refresh Data'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Form Modal */}
        {showForm && (
          <ExpenseForm 
            onClose={() => setShowForm(false)}
            onExpenseAdded={handleExpenseAdded}
            authToken={authToken}
            handleAuthError={handleAuthError}
          />
        )}
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float-data {
          0%, 100% { 
            transform: translateY(0px) translateX(0px) rotate(0deg); 
            opacity: 0.2; 
          }
          25% { 
            transform: translateY(-10px) translateX(5px) rotate(90deg); 
            opacity: 0.5; 
          }
          50% { 
            transform: translateY(-20px) translateX(-5px) rotate(180deg); 
            opacity: 0.8; 
          }
          75% { 
            transform: translateY(-10px) translateX(-10px) rotate(270deg); 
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

export default ExpenseDashboard;