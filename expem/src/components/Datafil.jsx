// components/DateRangeFilter.jsx
import React, { useState } from 'react';

const DateRangeFilter = ({ onFilter }) => {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(false);
  const [focusedField, setFocusedField] = useState('');

  const handleFilter = () => {
    if (startDate && endDate) {
      onFilter(startDate, endDate);
      setIsActive(true);
    }
  };

  const handleClear = () => {
    setStartDate('');
    setEndDate('');
    setIsActive(false);
    onFilter('', '');
  };

  // Quick date presets
  const getQuickDateRange = (days) => {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return {
      start: startDate.toISOString().split('T')[0],
      end: endDate.toISOString().split('T')[0]
    };
  };

  const handleQuickFilter = (days, label) => {
    const { start, end } = getQuickDateRange(days);
    setStartDate(start);
    setEndDate(end);
    onFilter(start, end);
    setIsActive(true);
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8 hover:border-gray-600/50 transition-all duration-300">

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25">
            <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-light text-white">Date Range Filter</h3>
            <p className="text-blue-400 text-sm">Filter transactions by date period</p>
          </div>
        </div>

        {/* Active Filter Indicator */}
        {isActive && (
          <div className="flex items-center space-x-2 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-full">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
            <span className="text-green-400 text-sm font-medium">Filter Active</span>
          </div>
        )}
      </div>

      {/* Quick Filter Buttons */}
      <div className="mb-6">
        <div className="flex items-center space-x-2 mb-4">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          <span className="text-sm font-medium text-gray-300">Quick Filters</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { days: 7, label: 'Last 7 days' },
            { days: 30, label: 'Last 30 days' },
            { days: 90, label: 'Last 3 months' },
            { days: 365, label: 'Last year' }
          ].map((preset) => (
            <button
              key={preset.days}
              onClick={() => handleQuickFilter(preset.days, preset.label)}
              className="px-4 py-2 bg-gradient-to-r from-blue-500/20 to-cyan-500/20 border border-blue-500/30 text-blue-300 rounded-xl hover:from-blue-500/30 hover:to-cyan-500/30 hover:text-blue-200 transition-all duration-200 text-sm font-medium"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Date Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">

        {/* Start Date */}
        <div className="space-y-3">
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-300">
            From Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="startDate"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              onFocus={() => setFocusedField('startDate')}
              onBlur={() => setFocusedField('')}
              className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white backdrop-blur-sm ${
                focusedField === 'startDate' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
              }`}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            {/* Date Display */}
            {startDate && (
              <div className="mt-2 text-right">
                <span className="text-blue-400 text-sm font-medium">
                  {formatDateDisplay(startDate)}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* End Date */}
        <div className="space-y-3">
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-300">
            To Date
          </label>
          <div className="relative">
            <input
              type="date"
              id="endDate"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              onFocus={() => setFocusedField('endDate')}
              onBlur={() => setFocusedField('')}
              min={startDate} // Prevent end date before start date
              className={`w-full px-4 py-4 bg-gray-800/50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 text-white backdrop-blur-sm ${
                focusedField === 'endDate' ? 'border-blue-500/50 bg-blue-500/5' : 'border-gray-600/50 hover:border-gray-500/50'
              }`}
            />
            <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            {/* Date Display */}
            {endDate && (
              <div className="mt-2 text-right">
                <span className="text-blue-400 text-sm font-medium">
                  {formatDateDisplay(endDate)}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Date Range Summary */}
      {startDate && endDate && (
        <div className="mb-6 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-500/30 rounded-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="text-blue-300 text-sm font-medium">Date Range Selected</span>
            </div>
            <div className="text-blue-400 text-sm">
              {Math.ceil((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24)) + 1} days
            </div>
          </div>
          <div className="mt-2 text-sm text-blue-200">
            From <span className="font-medium">{formatDateDisplay(startDate)}</span> to{' '}
            <span className="font-medium">{formatDateDisplay(endDate)}</span>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button 
          onClick={handleFilter} 
          disabled={!startDate || !endDate}
          className="group flex-1 flex items-center justify-center px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:from-gray-600 disabled:to-gray-700 text-white rounded-xl font-medium transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/25 disabled:shadow-none disabled:scale-100 disabled:cursor-not-allowed"
        >
          <span className="flex items-center">
            {!startDate || !endDate ? (
              <>
                <svg className="w-4 h-4 mr-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                Select Both Dates
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2 group-hover:rotate-12 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.414A1 1 0 013 6.707V4z" />
                </svg>
                Apply Date Filter
              </>
            )}
          </span>
        </button>

        {(startDate || endDate || isActive) && (
          <button 
            onClick={handleClear}
            className="group flex items-center justify-center px-6 py-4 bg-gradient-to-r from-gray-700/50 to-gray-600/50 hover:from-gray-600/50 hover:to-gray-500/50 border border-gray-600/50 text-gray-300 hover:text-gray-200 rounded-xl font-medium transition-all duration-300"
          >
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-2 group-hover:rotate-90 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              Clear Filter
            </span>
          </button>
        )}
      </div>

      {/* Filter Status Footer */}
      <div className="mt-6 pt-4 border-t border-gray-700/50">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2 text-gray-400">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>
              {isActive ? 'Filter applied to current view' : 'No date filter active'}
            </span>
          </div>

          {isActive && startDate && endDate && (
            <div className="text-blue-400 font-medium">
              {formatDateDisplay(startDate)} - {formatDateDisplay(endDate)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DateRangeFilter;