import React from 'react';

const EarningsChart = ({ summary }) => {
  if (!summary || !summary.summary) {
    return (
      <div className="bg-gradient-to-br from-gray-900/80 to-gray-800/80 backdrop-blur-md border border-gray-700/50 rounded-2xl p-8">
        <div className="flex flex-col justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-3 border-green-500 border-t-transparent mb-4"></div>
          <div className="text-gray-400 font-light">Loading earnings analytics...</div>
          <div className="text-xs text-gray-500 mt-2">Preparing your financial insights</div>
        </div>
      </div>
    );
  }

  const maxAmount = Math.max(...summary.summary.map(item => item.totalAmount));
  const totalEarnings = summary.summary.reduce((sum, item) => sum + item.totalAmount, 0);

  // Category colors for earnings
  const getCategoryColor = (category) => {
    const colors = {
      'salary': 'from-green-500 to-emerald-500',
      'investment return': 'from-blue-500 to-cyan-500',
      'bonus': 'from-amber-500 to-yellow-500',
      'other': 'from-purple-500 to-pink-500',
      'freelance': 'from-orange-500 to-red-500'
    };
    return colors[category?.toLowerCase()] || 'from-gray-500 to-gray-600';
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

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  return (
    <div className="space-y-8">
      {/* Chart Header */}
      <div className="text-center">
        <h2 className="text-3xl font-light text-white mb-2">Earnings Analytics</h2>
        <p className="text-green-400 font-light">Breakdown of your income sources</p>

        {/* Total Earnings Display */}
        <div className="inline-flex items-center space-x-2 mt-4 px-6 py-3 bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-full">
          <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-green-400 font-medium">Total: {formatCurrency(totalEarnings)}</span>
        </div>
      </div>

      {/* Enhanced Bar Chart */}
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8">
        <div className="mb-8">
          <h3 className="text-xl font-medium text-white mb-6 text-center">Income Distribution</h3>

          <div className="flex flex-col md:flex-row md:justify-center md:items-end space-y-6 md:space-y-0 md:space-x-8 min-h-80 relative">
            {/* Background grid lines */}
            <div className="absolute inset-0 opacity-10">
              {Array.from({ length: 5 }).map((_, i) => (
                <div 
                  key={i}
                  className="absolute left-0 right-0 border-t border-gray-600"
                  style={{ bottom: `${i * 20}%` }}
                ></div>
              ))}
            </div>

            {summary.summary.map((item, index) => {
              const heightPercentage = (item.totalAmount / maxAmount) * 100;
              const barHeight = Math.max(heightPercentage * 3, 60); // Min height of 60px
              const percentage = ((item.totalAmount / totalEarnings) * 100).toFixed(1);

              return (
                <div key={item._id} className="flex flex-col items-center group relative z-10">
                  {/* Bar with gradient and glow effect */}
                  <div className="relative">
                    <div 
                      className={`w-24 rounded-t-2xl bg-gradient-to-t ${getCategoryColor(item._id)} shadow-lg transition-all duration-500 hover:scale-105 hover:shadow-2xl relative overflow-hidden`}
                      style={{ height: `${barHeight}px` }}
                    >
                      {/* Animated shine effect */}
                      <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/20 to-transparent transform -skew-y-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>

                      {/* Amount label inside bar */}
                      <div className="absolute inset-0 flex flex-col items-center justify-start pt-3">
                        <span className="text-white font-bold text-sm">
                          {formatCurrency(item.totalAmount)}
                        </span>
                        <span className="text-white/80 text-xs mt-1">
                          {percentage}%
                        </span>
                      </div>

                      {/* Glow effect */}
                      <div className={`absolute inset-0 bg-gradient-to-t ${getCategoryColor(item._id)} opacity-50 blur-lg scale-110 -z-10`}></div>
                    </div>

                    {/* Base platform */}
                    <div className="w-24 h-2 bg-gray-700 rounded-b-lg border-t border-gray-600"></div>
                  </div>

                  {/* Category label with icon */}
                  <div className="mt-4 text-center">
                    <div className="text-2xl mb-1">{getCategoryIcon(item._id)}</div>
                    <div className="font-medium text-white capitalize text-sm">
                      {item._id.replace('_', ' ')}
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {item.count} transaction{item.count !== 1 ? 's' : ''}
                    </div>
                  </div>

                  {/* Hover tooltip */}
                  <div className="absolute bottom-full mb-2 left-1/2 transform -translate-x-1/2 bg-black/90 text-white text-xs rounded-lg px-3 py-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
                    <div className="font-medium">{item._id.replace('_', ' ')}</div>
                    <div>Avg: {formatCurrency(item.avgAmount)}</div>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black/90"></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Enhanced Summary Statistics */}
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-medium text-white">Detailed Breakdown</h3>
          <div className="flex items-center space-x-2 text-green-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <span className="text-sm font-medium">Statistics</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {summary.summary.map((item, index) => {
            const percentage = ((item.totalAmount / totalEarnings) * 100).toFixed(1);

            return (
              <div 
                key={item._id} 
                className="bg-gradient-to-br from-gray-800/60 to-gray-700/60 backdrop-blur-sm border border-gray-600/30 rounded-xl p-6 hover:border-gray-500/50 transition-all duration-300 group"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getCategoryColor(item._id)} flex items-center justify-center text-xl shadow-lg`}>
                      {getCategoryIcon(item._id)}
                    </div>
                    <div>
                      <h4 className="font-medium text-white capitalize text-lg">
                        {item._id.replace('_', ' ')}
                      </h4>
                      <p className="text-gray-400 text-sm">{percentage}% of total</p>
                    </div>
                  </div>

                  {/* Trend indicator */}
                  <div className="text-green-400">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-light text-white mb-1">
                      {formatCurrency(item.totalAmount)}
                    </div>
                    <div className="text-xs text-gray-400">Total Amount</div>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-light text-white mb-1">
                      {item.count}
                    </div>
                    <div className="text-xs text-gray-400">Transactions</div>
                  </div>

                  <div className="text-center">
                    <div className="text-2xl font-light text-white mb-1">
                      {formatCurrency(item.avgAmount)}
                    </div>
                    <div className="text-xs text-gray-400">Average</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full bg-gradient-to-r ${getCategoryColor(item._id)} transition-all duration-1000 ease-out`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary totals at bottom */}
        <div className="mt-8 pt-6 border-t border-gray-700/50">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
            <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-xl p-4">
              <div className="text-3xl font-light text-green-400 mb-1">
                {formatCurrency(totalEarnings)}
              </div>
              <div className="text-sm text-green-300">Total Earnings</div>
            </div>

            <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-xl p-4">
              <div className="text-3xl font-light text-blue-400 mb-1">
                {summary.summary.length}
              </div>
              <div className="text-sm text-blue-300">Income Sources</div>
            </div>

            <div className="bg-gradient-to-br from-amber-500/20 to-yellow-500/20 border border-amber-500/30 rounded-xl p-4">
              <div className="text-3xl font-light text-amber-400 mb-1">
                {formatCurrency(totalEarnings / summary.summary.length)}
              </div>
              <div className="text-sm text-amber-300">Avg per Source</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EarningsChart;