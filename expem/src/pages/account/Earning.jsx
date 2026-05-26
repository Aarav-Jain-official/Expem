// components/EarningsDashboard.jsx
import React, { useState, useEffect } from 'react';
import EarningsOverview from '../../components/Earningover.jsx';
import EarningsTable from '../../components/Earningtab.jsx';
import EarningsForm from '../../components/Earningform.jsx';
import EarningsChart from '../../components/Earningch.jsx';
import DateRangeFilter from '../../components/Datafil.jsx';
import customFetch from '../../hooks/CustomFetch.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/UseAuth.jsx';

const EarningsDashboard = () => {
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  
  const { authToken, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authToken) {
      fetchEarnings();
      fetchSummary();
    }
  }, []);

  const handleAuthError = () => {
    setError('Session expired. Please login again.');
    logout();
    navigate('/login');
  };

  const fetchEarnings = async (params = {}) => {
    if (!authToken) return;

    setLoading(true);
    setError('');

    try {
      const response = await customFetch('/transact', {}, authToken, handleAuthError);

      if (response) {
        const allTransactions = response.success && response.data ? response.data : 
                               Array.isArray(response) ? response : [];

        const earningsCategories = ['salary', 'investment return', 'bonus', 'other'];


        let filteredEarnings = allTransactions.filter(transaction => {
          const isCredit = transaction.type === 'credit';
          const isEarningsCategory = earningsCategories.includes(transaction.category?.toLowerCase());

          return isCredit && isEarningsCategory;
        });

        if (params.startDate) {
          filteredEarnings = filteredEarnings.filter(t => 
            new Date(t.date) >= new Date(params.startDate)
          );
        }

        if (params.endDate) {
          filteredEarnings = filteredEarnings.filter(t => 
            new Date(t.date) <= new Date(params.endDate)
          );
        }

        console.log('🎯 Final earnings count:', filteredEarnings.length);
        setEarnings(filteredEarnings);
      }
    } catch (error) {
      setError('Failed to fetch earnings: ' + error.message);
      console.error('Error fetching earnings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSummary = async () => {
    if (!authToken) return;

    try {
      const response = await customFetch('/transact', {}, authToken, handleAuthError);

      if (response) {
        const allTransactions = response.success && response.data ? response.data : 
                               Array.isArray(response) ? response : [];

        const earningsCategories = ['salary', 'investment return', 'bonus', 'other'];
        const earnings = allTransactions.filter(transaction => 
          transaction.type === 'credit' && 
          earningsCategories.includes(transaction.category?.toLowerCase())
        );

        const summaryData = {
          totalEarnings: earnings.reduce((sum, t) => sum + t.amount, 0),
          summary: earningsCategories.map(category => {
            const categoryEarnings = earnings.filter(t => 
              t.category?.toLowerCase() === category.toLowerCase()
            );
            return {
              _id: category,
              totalAmount: categoryEarnings.reduce((sum, t) => sum + t.amount, 0),
              count: categoryEarnings.length,
              avgAmount: categoryEarnings.length > 0 ? 
                categoryEarnings.reduce((sum, t) => sum + t.amount, 0) / categoryEarnings.length : 0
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
    fetchEarnings(params);
  };

  const handleEarningAdded = () => {
    fetchEarnings();
    fetchSummary();
    setShowForm(false);
  };

  const handleEarningDeleted = () => {
    fetchEarnings();
    fetchSummary();
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!authToken) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
        </div>

        <div className="text-center relative z-10">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl mx-auto flex items-center justify-center mb-4 shadow-lg shadow-green-500/25">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      {/* Animated Grid Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:50px_50px]"></div>
      </div>

      {/* Floating Financial Data Points */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 18 }).map((_, i) => (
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
            <div className="text-xs text-green-400 font-mono">
              {Math.random() > 0.7 ? `₹${(Math.random() * 100000).toFixed(0)}` : 
               Math.random() > 0.4 ? `+${(Math.random() * 25).toFixed(1)}%` :
               `${(Math.random() * 500).toFixed(0)}K`}
            </div>
          </div>
        ))}
      </div>

      {/* Earnings Particle System */}
      <div className="fixed inset-0 pointer-events-none z-10">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-green-400 rounded-full animate-particle-rise opacity-40"
            style={{
              left: `${Math.random() * 100}%`,
              bottom: '0px',
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${12 + Math.random() * 8}s`
            }}
          />
        ))}
      </div>

      {/* Background Glows */}
      <div className="fixed top-1/5 left-1/5 w-72 h-72 bg-gradient-to-r from-green-500/8 to-emerald-500/8 rounded-full blur-3xl pointer-events-none animate-float-glow"></div>
      <div className="fixed bottom-1/4 right-1/3 w-56 h-56 bg-gradient-to-r from-amber-500/8 to-yellow-500/8 rounded-full blur-3xl pointer-events-none animate-float-glow-reverse"></div>
      <div className="fixed top-1/2 right-1/4 w-80 h-80 bg-gradient-to-r from-blue-500/5 via-green-500/5 to-blue-500/5 rounded-full blur-3xl pointer-events-none animate-pulse-slow"></div>

      <div className="relative z-20 py-8">
        <div className="max-w-7xl mx-auto px-4">
          {/* Header */}
          <div className="mb-8 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-3xl p-8 shadow-2xl">
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/25">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-4xl font-light text-white mb-2">Earnings Dashboard</h1>
                  <p className="text-green-400 font-light">Track and manage your income sources</p>

                  <div className="inline-flex items-center space-x-2 mt-3 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span className="text-green-400 text-sm">Income Tracking Active</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-500/20 to-blue-600/20 border border-blue-500/30 text-blue-400 rounded-xl hover:from-blue-500/30 hover:to-blue-600/30 transition-all duration-300 backdrop-blur-sm"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                  </svg>
                  Dashboard
                </button>

                <button
                  onClick={() => navigate('/transact')}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-purple-500/20 to-purple-600/20 border border-purple-500/30 text-purple-400 rounded-xl hover:from-purple-500/30 hover:to-purple-600/30 transition-all duration-300 backdrop-blur-sm"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                  Transactions
                </button>

                <button
                  onClick={handleLogout}
                  className="flex items-center px-4 py-2 bg-gradient-to-r from-red-500/20 to-red-600/20 border border-red-500/30 text-red-400 rounded-xl hover:from-red-500/30 hover:to-red-600/30 transition-all duration-300 backdrop-blur-sm"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-6 bg-gradient-to-r from-red-500/10 to-red-600/10 border border-red-500/30 backdrop-blur-sm rounded-2xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg className="w-5 h-5 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                  <div>
                    <strong className="font-semibold text-red-400">Error:</strong>
                    <span className="text-red-300 ml-2">{error}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setError('')} 
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}

          {/* Loading Overlay */}
          {loading && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
              <div className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 backdrop-blur-md border border-gray-700/50 p-8 rounded-3xl shadow-2xl">
                <div className="flex items-center space-x-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-3 border-green-500 border-t-transparent"></div>
                  <span className="text-xl font-light text-white">Processing earnings data...</span>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="mb-8 bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex">
              {[
                { key: 'overview', label: 'Overview', icon: '📊', description: 'Summary & Recent' },
                { key: 'details', label: 'Details', icon: '📋', description: 'All Transactions' },
                { key: 'analytics', label: 'Analytics', icon: '📈', description: 'Charts & Insights' }
              ].map((tab) => (
                <button 
                  key={tab.key}
                  className={`flex-1 px-6 py-4 text-center transition-all duration-300 relative group ${
                    activeTab === tab.key
                      ? 'bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-b-2 border-green-400'
                      : 'text-gray-400 hover:text-gray-300 hover:bg-gray-800/50'
                  }`}
                  onClick={() => setActiveTab(tab.key)}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <span className="text-2xl">{tab.icon}</span>
                    <div>
                      <div className="font-medium">{tab.label}</div>
                      <div className="text-xs opacity-75">{tab.description}</div>
                    </div>
                  </div>

                  {activeTab === tab.key && (
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-emerald-500/10 blur-xl -z-10"></div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-3xl shadow-2xl p-8">
            {activeTab === 'overview' && (
              <div className="space-y-8">
                <EarningsOverview summary={summary} />
                <DateRangeFilter onFilter={handleDateRangeFilter} />
                <EarningsTable 
                  earnings={earnings} 
                  setEarnings={setEarnings}
                  loading={loading} 
                  authToken={authToken}
                  handleAuthError={handleAuthError}
                  onRefresh={handleEarningDeleted}
                />

                <div className="text-center">
                  <button 
                    className="group bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-8 py-4 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/25"
                    onClick={() => setShowForm(true)}
                  >
                    <span className="flex items-center">
                      <svg className="w-5 h-5 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Add New Earning
                    </span>
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'details' && (
              <EarningsTable 
                earnings={earnings} 
                setEarnings={setEarnings}
                loading={loading} 
                detailed={true}
                authToken={authToken}
                handleAuthError={handleAuthError}
                onRefresh={handleEarningDeleted}
              />
            )}

            {activeTab === 'analytics' && (
              <EarningsChart summary={summary} />
            )}

            <div className="mt-8 text-center border-t border-gray-700/50 pt-6">
              <button
                onClick={() => {
                  fetchEarnings();
                  fetchSummary();
                }}
                disabled={loading}
                className="group bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 disabled:from-gray-600 disabled:to-gray-700 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/25 disabled:shadow-none disabled:scale-100"
              >
                <span className="flex items-center">
                  <svg className={`w-5 h-5 mr-2 ${loading ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {loading ? 'Refreshing...' : 'Refresh Data'}
                </span>
              </button>
            </div>
          </div>

          {/* Form Modal */}
          {showForm && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
              <div className="w-full max-w-2xl">
                <EarningsForm 
                  onClose={() => setShowForm(false)}
                  onEarningAdded={handleEarningAdded}
                  authToken={authToken}
                  handleAuthError={handleAuthError}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float-data {
          0%, 100% { transform: translateY(0px) translateX(0px); opacity: 0.2; }
          50% { transform: translateY(-30px) translateX(20px); opacity: 0.8; }
        }

        @keyframes particle-rise {
          0% { transform: translateY(0px); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-100vh); opacity: 0; }
        }

        @keyframes float-glow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(-15px) translateX(10px); }
          66% { transform: translateY(10px) translateX(-8px); }
        }

        @keyframes float-glow-reverse {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          33% { transform: translateY(10px) translateX(-10px); }
          66% { transform: translateY(-15px) translateX(8px); }
        }

        @keyframes pulse-slow {
          0%, 100% { opacity: 0.05; transform: scale(1); }
          50% { opacity: 0.1; transform: scale(1.05); }
        }

        .animate-float-data { animation: float-data 15s ease-in-out infinite; }
        .animate-particle-rise { animation: particle-rise 12s linear infinite; }
        .animate-float-glow { animation: float-glow 14s ease-in-out infinite; }
        .animate-float-glow-reverse { animation: float-glow-reverse 16s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 8s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default EarningsDashboard;
