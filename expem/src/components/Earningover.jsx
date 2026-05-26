// components/EarningsOverview.jsx
import React from 'react';

const EarningsOverview = ({ summary }) => {
  if (!summary) {
    return (
      <div className="mb-8">
        <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8">
          <div className="flex flex-col justify-center items-center py-12">
            <div className="relative mb-6">
              <div className="animate-spin rounded-full h-12 w-12 border-3 border-green-500 border-t-transparent"></div>
              <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border border-green-400/30"></div>
            </div>
            <div className="text-gray-400 font-light text-lg">Loading earnings summary...</div>
            <div className="text-xs text-gray-500 mt-2">Preparing your financial overview</div>
          </div>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount) => {
    if (!amount) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const getCategoryIcon = (category) => {
    const icons = {
      'salary': '💼',
      'investment return': '📈',
      'bonus': '🎁',
      'other': '💰',
      'freelance': '🖥️'
    };
    return icons[category?.toLowerCase()] || '💵';
  };

  const getCategoryGradient = (category) => {
    const gradients = {
      'salary': 'from-green-500/20 to-emerald-500/20 border-green-500/30',
      'investment return': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30',
      'bonus': 'from-amber-500/20 to-yellow-500/20 border-amber-500/30',
      'other': 'from-purple-500/20 to-pink-500/20 border-purple-500/30',
      'freelance': 'from-orange-500/20 to-red-500/20 border-orange-500/30'
    };
    return gradients[category?.toLowerCase()] || 'from-gray-500/20 to-gray-600/20 border-gray-500/30';
  };

  const getCategoryAccentColor = (category) => {
    const colors = {
      'salary': 'text-green-400',
      'investment return': 'text-blue-400',
      'bonus': 'text-amber-400',
      'other': 'text-purple-400',
      'freelance': 'text-orange-400'
    };
    return colors[category?.toLowerCase()] || 'text-gray-400';
  };

  const totalEarnings = summary.totalEarnings || 0;
  const summaryItems = summary.summary || [];

  return (
    <div className="mb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-light text-white">Earnings Overview</h2>
            <p className="text-green-400 text-sm">Your income performance summary</p>
          </div>
        </div>

        {/* Live Update Indicator */}
        <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
          <span className="text-green-400 text-sm font-medium">Live</span>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Total Earnings Card - Featured */}
        <div className="md:col-span-2 lg:col-span-1 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 backdrop-blur-sm rounded-2xl p-6 hover:border-green-400/50 transition-all duration-300 group relative overflow-hidden">

          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.3)_1px,transparent_1px)] bg-[length:20px_20px]"></div>
          </div>

          <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-green-300 uppercase tracking-wider">
                    Total Earnings
                  </h3>
                  <p className="text-xs text-green-200">All income sources</p>
                </div>
              </div>

              {/* Growth Indicator */}
              <div className="flex items-center text-green-400">
                <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
                <span className="text-xs font-medium">Growth</span>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-4xl font-light text-white group-hover:text-green-100 transition-colors">
                {formatCurrency(totalEarnings)}
              </p>
              <p className="text-sm text-green-300">
                Across {summaryItems.length} income {summaryItems.length === 1 ? 'source' : 'sources'}
              </p>
            </div>

            {/* Progress visualization */}
            <div className="mt-4">
              <div className="h-1 bg-green-900/50 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-green-400 to-emerald-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Individual Category Cards */}
        {summaryItems.map((item, index) => {
          const percentage = totalEarnings > 0 ? ((item.totalAmount / totalEarnings) * 100).toFixed(1) : 0;

          return (
            <div 
              key={item._id} 
              className={`bg-gradient-to-br ${getCategoryGradient(item._id)} backdrop-blur-sm rounded-2xl p-6 hover:scale-105 transition-all duration-300 group relative overflow-hidden`}
            >
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.3)_1px,transparent_1px)] bg-[length:15px_15px]"></div>
              </div>

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 bg-gray-800/50 rounded-xl flex items-center justify-center text-xl group-hover:scale-110 transition-transform duration-300`}>
                      {getCategoryIcon(item._id)}
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-300 uppercase tracking-wider capitalize">
                        {item._id.replace('_', ' ')}
                      </h3>
                      <p className="text-xs text-gray-400">{percentage}% of total</p>
                    </div>
                  </div>

                  {/* Transaction count badge */}
                  <div className="bg-gray-800/50 px-2 py-1 rounded-full">
                    <span className="text-xs text-gray-300 font-medium">{item.count}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className={`text-3xl font-light text-white group-hover:scale-105 transition-transform duration-300`}>
                    {formatCurrency(item.totalAmount)}
                  </p>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                      </svg>
                      <span className="text-gray-400">Transactions:</span>
                      <span className={`${getCategoryAccentColor(item._id)} font-medium`}>
                        {item.count}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-1">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-400">Average:</span>
                      <span className={`${getCategoryAccentColor(item._id)} font-medium`}>
                        {formatCurrency(item.avgAmount)}
                      </span>
                    </div>
                  </div>

                  {/* Progress bar showing percentage of total */}
                  <div className="mt-3">
                    <div className="h-1 bg-gray-700/50 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${getCategoryGradient(item._id).split(' ')[0].replace('/20', '')} to-current rounded-full transition-all duration-1000 ease-out`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add placeholder cards if less than expected categories */}
        {summaryItems.length < 3 && (
          <div className="bg-gradient-to-br from-gray-800/60 to-gray-700/60 backdrop-blur-sm border border-gray-600/30 rounded-2xl p-6 hover:border-gray-500/50 transition-all duration-300 group relative overflow-hidden">
            <div className="relative z-10 text-center">
              <div className="w-12 h-12 bg-gray-700/50 rounded-xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
              </div>
              <h3 className="text-sm font-medium text-gray-400 mb-2">Add Income Source</h3>
              <p className="text-xs text-gray-500 mb-4">Track more earning categories</p>
              <button className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg hover:from-blue-500/30 hover:to-blue-600/30 transition-all duration-300 text-sm">
                Add New
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Summary Stats Footer */}
      {summaryItems.length > 0 && (
        <div className="mt-8 bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-2xl font-light text-green-400 mb-1">
                {summaryItems.reduce((sum, item) => sum + item.count, 0)}
              </div>
              <div className="text-sm text-gray-400">Total Transactions</div>
            </div>

            <div>
              <div className="text-2xl font-light text-blue-400 mb-1">
                {formatCurrency(summaryItems.reduce((sum, item) => sum + item.avgAmount, 0) / summaryItems.length)}
              </div>
              <div className="text-sm text-gray-400">Avg per Source</div>
            </div>

            <div>
              <div className="text-2xl font-light text-amber-400 mb-1">
                {summaryItems.length}
              </div>
              <div className="text-sm text-gray-400">Active Sources</div>
            </div>

            <div>
              <div className="text-2xl font-light text-purple-400 mb-1">
                {Math.max(...summaryItems.map(item => item.count))}
              </div>
              <div className="text-sm text-gray-400">Most Frequent</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EarningsOverview;