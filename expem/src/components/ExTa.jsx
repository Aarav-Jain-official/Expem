import React, { useState } from 'react';

const ExpenseTable = ({ expenses, setExpenses, loading, detailed = false, authToken, handleAuthError, onRefresh }) => {
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [deleteModal, setDeleteModal] = useState({ show: false, expense: null });
  const [deletingId, setDeletingId] = useState(null);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const categoryIcons = {
    food: { icon: '🍽️', color: 'from-orange-500 to-red-500', accentColor: 'text-orange-400' },
    transportation: { icon: '🚗', color: 'from-blue-500 to-cyan-500', accentColor: 'text-blue-400' },
    shopping: { icon: '🛍️', color: 'from-purple-500 to-pink-500', accentColor: 'text-purple-400' },
    entertainment: { icon: '🎬', color: 'from-pink-500 to-rose-500', accentColor: 'text-pink-400' },
    utilities: { icon: '🏠', color: 'from-green-500 to-emerald-500', accentColor: 'text-green-400' },
    healthcare: { icon: '❤️', color: 'from-red-500 to-pink-500', accentColor: 'text-red-400' },
    other: { icon: '💳', color: 'from-gray-500 to-gray-600', accentColor: 'text-gray-400' },
  };

  const handleDeleteClick = (expense) => {
    setDeleteModal({ show: true, expense });
  };

 const handleDeleteConfirm = async () => {
  if (!deleteModal.expense) return;
  
  const expenseToDelete = deleteModal.expense;
  setDeletingId(expenseToDelete._id);
  
  try {
    // Your API base URL - adjust if different
    const API_BASE_URL = 'http://localhost:8000/api/v1';
    
    // Use the correct route: /users/expense/:expenseId
    const response = await fetch(`${API_BASE_URL}/users/expense/${expenseToDelete._id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      }
    });

    console.log('Delete response status:', response.status);
    
    // Handle 401 Unauthorized (session expired)
    if (response.status === 401) {
      if (handleAuthError) {
        handleAuthError();
      }
      throw new Error('Session expired. Please login again.');
    }
    
    let data;
    const contentType = response.headers.get('content-type');
    
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { message: text } : { message: 'Deleted successfully' };
    }

    console.log('Delete response data:', data);

    // Check if the response was successful
    if (response.ok && data.success) {
      // Update state by removing the deleted expense
      setExpenses(prevExpenses => 
        prevExpenses.filter(expense => expense._id !== expenseToDelete._id)
      );

      // Close modal
      setDeleteModal({ show: false, expense: null });
      
      // Call refresh callback if provided
      if (onRefresh) {
        onRefresh();
      }
      
      console.log('✅ Expense deleted successfully');
      alert('Expense deleted successfully!');
    } else {
      throw new Error(data.message || `Failed to delete: ${response.status}`);
    }
  } catch (error) {
    console.error('Delete error:', error);
    alert(`Failed to delete expense: ${error.message}`);
  } finally {
    setDeletingId(null);
  }
};

  const handleDeleteCancel = () => {
    setDeleteModal({ show: false, expense: null });
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl overflow-hidden">
        <div className="flex flex-col justify-center items-center py-16">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-3 border-red-500 border-t-transparent"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border border-red-400/30"></div>
          </div>
          <div className="text-gray-400 font-light text-lg">Loading expense data...</div>
          <div className="text-xs text-gray-500 mt-2">Fetching your spending history</div>
        </div>

        <div className="p-8 space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-gray-800/40 rounded-xl p-6 animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="bg-gray-700/50 rounded-xl w-12 h-12"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-700/50 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-700/50 rounded w-1/2"></div>
                </div>
                <div className="h-6 bg-gray-700/50 rounded w-20"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!expenses.length) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-12">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-r from-red-500/20 to-orange-500/20 border border-red-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-2xl font-light text-white mb-3">No expenses found</h3>
          <p className="text-gray-400 mb-6">Start tracking your expenses by adding your first expense record</p>
        </div>
      </div>
    );
  }

  const sortedExpenses = [...expenses].sort((a, b) => {
    const aVal = a[sortBy];
    const bVal = b[sortBy];

    if (sortBy === 'date') {
      return sortOrder === 'desc' 
        ? new Date(bVal) - new Date(aVal)
        : new Date(aVal) - new Date(bVal);
    }

    if (sortBy === 'amount') {
      return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
    }

    return sortOrder === 'desc' 
      ? bVal.localeCompare(aVal)
      : aVal.localeCompare(bVal);
  });

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const totalAmount = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0);

  return (
    <>
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl overflow-hidden shadow-2xl">

        {/* Table Header */}
        <div className="px-8 py-6 bg-gradient-to-r from-gray-900/80 to-gray-800/80 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg shadow-red-500/25">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
              </div>
              <div>
                <h3 className="text-2xl font-light text-white">Expense Records</h3>
                <p className="text-red-400 text-sm">Your recent spending transactions</p>
              </div>
            </div>

            <div className="flex items-center space-x-6 text-sm">
              <div className="text-center">
                <div className="text-red-400 font-semibold">{expenses.length}</div>
                <div className="text-gray-400">Records</div>
              </div>
              <div className="text-center">
                <div className="text-red-400 font-semibold">{formatCurrency(totalAmount)}</div>
                <div className="text-gray-400">Total</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sort Controls */}
        <div className="px-8 py-4 bg-gradient-to-r from-gray-800/60 to-gray-700/60 border-b border-gray-700/50">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-400">Sort by:</span>
            <div className="flex space-x-2">
              {[
                { field: 'date', label: 'Date', icon: '📅' },
                { field: 'amount', label: 'Amount', icon: '💰' },
                { field: 'category', label: 'Category', icon: '🏷️' }
              ].map((sort) => (
                <button
                  key={sort.field}
                  onClick={() => handleSort(sort.field)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-all duration-200 ${
                    sortBy === sort.field
                      ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                      : 'bg-gray-700/50 text-gray-400 hover:bg-gray-600/50 hover:text-gray-300'
                  }`}
                >
                  <span className="mr-1">{sort.icon}</span>
                  {sort.label}
                  {sortBy === sort.field && (
                    <span className="ml-1">
                      {sortOrder === 'desc' ? '↓' : '↑'}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Expense Items */}
        <div className="p-8 space-y-4 max-h-96 overflow-y-auto">
          {sortedExpenses.map((expense, index) => {
            const categoryData = categoryIcons[expense.category?.toLowerCase()] || 
                                { icon: '💳', color: 'from-gray-500 to-gray-600', accentColor: 'text-gray-400' };

            return (
              <div 
                key={expense._id} 
                className="bg-gradient-to-br from-gray-800/60 to-gray-700/60 backdrop-blur-sm border border-gray-600/30 rounded-xl p-6 hover:border-gray-500/50 hover:scale-102 transition-all duration-300 group"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 bg-gradient-to-br ${categoryData.color} rounded-xl flex items-center justify-center text-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                      {categoryData.icon}
                    </div>
                    <div>
                      <h3 className="font-medium text-white text-lg group-hover:text-gray-200 transition-colors">
                        {expense.description}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-lg border bg-gradient-to-r ${categoryData.color.replace('from-', 'from-').replace('to-', 'to-')} bg-opacity-20 border-opacity-30 backdrop-blur-sm`}>
                          <span className="mr-1">{categoryData.icon}</span>
                          <span className={`capitalize ${categoryData.accentColor}`}>
                            {expense.category?.replace('_', ' ')}
                          </span>
                        </span>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-gray-400 text-xs">
                          {new Date(expense.date).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </span>
                      </div>
                      {detailed && (
                        <p className="text-xs text-gray-500 mt-1">
                          ID: {expense._id?.slice(-8) || 'N/A'}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-light text-white group-hover:text-red-100 transition-colors">
                      {formatCurrency(Number(expense.amount))}
                    </p>
                    <p className="text-sm text-red-400 font-medium">
                      Expense
                    </p>
                    {detailed && (
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(expense.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions with Delete Button */}
                {detailed && (
                  <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-600/30">
                    <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 rounded-xl text-xs font-medium bg-red-500/20 text-red-400 border border-red-500/30">
                        Debit Transaction
                      </span>
                      <span className="text-xs text-gray-400">
                        Added {new Date(expense.createdAt || expense.date).toLocaleDateString('en-IN')}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleDeleteClick(expense)}
                        disabled={deletingId === expense._id}
                        className={`p-2 rounded-lg transition-all duration-200 group/btn ${
                          deletingId === expense._id
                            ? 'bg-gray-700/50 cursor-not-allowed text-gray-500'
                            : 'text-gray-400 hover:text-red-400 hover:bg-red-500/20 border border-transparent hover:border-red-500/30'
                        }`}
                        title="Delete expense"
                      >
                        {deletingId === expense._id ? (
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-400 border-t-transparent"></div>
                        ) : (
                          <svg className="w-4 h-4 group-hover/btn:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Progress indicator for large expenses */}
                {Number(expense.amount) > totalAmount * 0.1 && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                      <span>Significant expense</span>
                      <span>{((Number(expense.amount) / totalAmount) * 100).toFixed(1)}% of total</span>
                    </div>
                    <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
                      <div 
                        className={`h-full bg-gradient-to-r ${categoryData.color} transition-all duration-1000 ease-out`}
                        style={{ width: `${Math.min((Number(expense.amount) / totalAmount) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer Summary */}
        <div className="px-8 py-4 bg-gradient-to-r from-gray-900/60 to-gray-800/60 border-t border-gray-700/50">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <span>Showing {expenses.length} expense records</span>
              </div>
              <div className="text-gray-400">•</div>
              <div className="text-red-400 font-medium">
                Total: {formatCurrency(totalAmount)}
              </div>
            </div>

            <div className="text-xs text-gray-500">
              {detailed ? 'Detailed view' : 'Summary view'} • Sorted by {sortBy} ({sortOrder === 'desc' ? 'high to low' : 'low to high'})
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scaleIn">
            <div className="px-6 py-5 bg-gradient-to-r from-red-500/20 to-orange-500/20 border-b border-red-500/30">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-500/30 rounded-xl flex items-center justify-center">
                  <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-white">Confirm Deletion</h3>
                  <p className="text-sm text-gray-400">This action cannot be undone</p>
                </div>
              </div>
            </div>

            <div className="px-6 py-6">
              <p className="text-gray-300 mb-4">Are you sure you want to delete this expense?</p>
              
              <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Description:</span>
                  <span className="text-sm font-medium text-white">{deleteModal.expense?.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Amount:</span>
                  <span className="text-sm font-semibold text-red-400">
                    {formatCurrency(deleteModal.expense?.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Category:</span>
                  <span className="text-sm text-white capitalize">{deleteModal.expense?.category}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start space-x-2 text-sm text-amber-400/80">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>This will permanently remove this expense record from your database.</span>
              </div>
            </div>

            <div className="px-6 py-4 bg-gray-900/50 border-t border-gray-700/50 flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                disabled={deletingId !== null}
                className="px-5 py-2.5 bg-gray-700/50 hover:bg-gray-700 text-white rounded-lg transition-all duration-200 border border-gray-600/50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={deletingId !== null}
                className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white rounded-lg transition-all duration-200 shadow-lg shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {deletingId !== null ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Delete Permanently</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes scaleIn {
          from { transform: scale(0.95); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
        .animate-scaleIn {
          animation: scaleIn 0.2s ease-out;
        }
      `}</style>
    </>
  );
};

export default ExpenseTable;
