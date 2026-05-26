import React, { useState } from 'react';

const EarningsTable = ({ earnings, setEarnings, loading, detailed = false, authToken, handleAuthError, onRefresh }) => {
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('desc');
  const [deleteModal, setDeleteModal] = useState({ show: false, earning: null });
  const [deletingId, setDeletingId] = useState(null);

  const formatCurrency = (amount) => {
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
    };
    return icons[category?.toLowerCase()] || '💵';
  };

  const getCategoryGradient = (category) => {
    const gradients = {
      'salary': 'from-green-500/20 to-emerald-500/20 border-green-500/30 text-green-300',
      'investment return': 'from-blue-500/20 to-cyan-500/20 border-blue-500/30 text-blue-300',
      'bonus': 'from-amber-500/20 to-yellow-500/20 border-amber-500/30 text-amber-300',
      'other': 'from-purple-500/20 to-pink-500/20 border-purple-500/30 text-purple-300',
    };
    return gradients[category?.toLowerCase()] || 'from-gray-500/20 to-gray-600/20 border-gray-500/30 text-gray-300';
  };

  const handleDeleteClick = (earning) => {
    setDeleteModal({ show: true, earning });
  };

  const handleDeleteConfirm = async () => {
    if (!deleteModal.earning) return;
    
    const earningToDelete = deleteModal.earning;
    setDeletingId(earningToDelete._id);
    
    try {
      const API_BASE_URL = 'http://localhost:8000/api/v1/users/earnings';
      
      const response = await fetch(`${API_BASE_URL}/${earningToDelete._id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        }
      });

      console.log('Delete response status:', response.status);
      
      let data;
      const contentType = response.headers.get('content-type');
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        data = { message: 'Deleted successfully' };
      }

      if (response.ok) {
        setEarnings(prevEarnings => 
          prevEarnings.filter(earning => earning._id !== earningToDelete._id)
        );

        setDeleteModal({ show: false, earning: null });
        
        if (onRefresh) {
          onRefresh();
        }
        
        console.log('✅ Earning deleted successfully');
      } else {
        throw new Error(data.message || `Failed to delete`);
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert(`Failed to delete earning: ${error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ show: false, earning: null });
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl overflow-hidden">
        <div className="flex flex-col justify-center items-center py-16">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-12 w-12 border-3 border-green-500 border-t-transparent"></div>
            <div className="absolute inset-0 animate-ping rounded-full h-12 w-12 border border-green-400/30"></div>
          </div>
          <div className="text-gray-400 font-light text-lg">Loading earnings data...</div>
        </div>
      </div>
    );
  }

  if (!earnings || earnings.length === 0) {
    return (
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8 text-center">
        <div className="text-gray-400 text-lg">No earnings found</div>
      </div>
    );
  }

  const sortedEarnings = [...earnings].sort((a, b) => {
    if (sortBy === 'date') {
      return sortOrder === 'desc' 
        ? new Date(b.date) - new Date(a.date)
        : new Date(a.date) - new Date(b.date);
    }
    if (sortBy === 'amount') {
      return sortOrder === 'desc' ? b.amount - a.amount : a.amount - b.amount;
    }
    return 0;
  });

  return (
    <>
      <div className="bg-gradient-to-br from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/30 rounded-2xl overflow-hidden shadow-2xl">
        {/* Table Header */}
        <div className="px-8 py-6 bg-gradient-to-r from-gray-900/80 to-gray-800/80 border-b border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-green-500/25">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h2 className="text-2xl font-light text-white">Earnings History</h2>
                <p className="text-green-400 text-sm">Detailed income transaction records</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-full">
              <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="text-green-400 text-sm font-medium">{earnings.length} records</span>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-800/60 to-gray-700/60 border-b border-gray-700/50">
              <tr>
                <th 
                  onClick={() => handleSort('date')}
                  className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase cursor-pointer hover:text-green-400 transition-colors"
                >
                  Date
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase">
                  Description
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-300 uppercase">
                  Category
                </th>
                <th 
                  onClick={() => handleSort('amount')}
                  className="px-6 py-4 text-right text-xs font-semibold text-gray-300 uppercase cursor-pointer hover:text-green-400 transition-colors"
                >
                  Amount
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-gray-300 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700/30">
              {sortedEarnings.map((earning, index) => (
                <tr 
                  key={earning._id} 
                  className="hover:bg-gray-800/40 transition-all duration-200"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-gray-700/50 rounded-lg flex items-center justify-center">
                        <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">
                          {new Date(earning.date).toLocaleDateString('en-IN', { 
                            day: '2-digit', 
                            month: 'short', 
                            year: 'numeric' 
                          })}
                        </div>
                        <div className="text-xs text-gray-400">
                          {new Date(earning.date).toLocaleDateString('en-IN', { weekday: 'long' })}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4">
                    <div className="max-w-xs">
                      <div className="text-sm font-medium text-white truncate">
                        {earning.description}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        ID: {earning._id?.slice(-6) || 'N/A'}
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`inline-flex items-center px-3 py-1 text-xs font-medium rounded-xl border bg-gradient-to-r ${getCategoryGradient(earning.category)}`}>
                      <span className="mr-2">{getCategoryIcon(earning.category)}</span>
                      <span className="capitalize">{earning.category}</span>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="text-lg font-semibold text-green-400">
                      {formatCurrency(earning.amount)}
                    </div>
                    <div className="text-xs text-gray-400">Credit</div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleDeleteClick(earning)}
                      disabled={deletingId === earning._id}
                      className={`inline-flex items-center px-4 py-2 rounded-lg transition-all duration-200 ${
                        deletingId === earning._id
                          ? 'bg-gray-700/50 cursor-not-allowed'
                          : 'bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 hover:border-red-500/50'
                      }`}
                      title="Delete earning"
                    >
                      {deletingId === earning._id ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-2 border-red-400 border-t-transparent mr-2"></div>
                          <span className="text-xs text-red-400">Deleting...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-4 h-4 text-red-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          <span className="text-xs text-red-400">Delete</span>
                        </>
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        <div className="px-8 py-4 bg-gradient-to-r from-gray-900/60 to-gray-800/60 border-t border-gray-700/50">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6 text-sm">
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Total Records:</span>
                <span className="text-white font-medium">{earnings.length}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-gray-400">Total Amount:</span>
                <span className="text-green-400 font-semibold">
                  {formatCurrency(earnings.reduce((sum, earning) => sum + earning.amount, 0))}
                </span>
              </div>
            </div>

            <div className="text-xs text-gray-500">
              Sorted by {sortBy} ({sortOrder === 'desc' ? 'newest' : 'oldest'} first)
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-gradient-to-br from-gray-900 to-gray-800 border border-gray-700/50 rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden animate-scaleIn">
            <div className="px-6 py-5 bg-gradient-to-r from-red-500/20 to-red-600/20 border-b border-red-500/30">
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
              <p className="text-gray-300 mb-4">Are you sure you want to delete this earning?</p>
              
              <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Description:</span>
                  <span className="text-sm font-medium text-white">{deleteModal.earning?.description}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Amount:</span>
                  <span className="text-sm font-semibold text-green-400">
                    {formatCurrency(deleteModal.earning?.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">Category:</span>
                  <span className="text-sm text-white capitalize">{deleteModal.earning?.category}</span>
                </div>
              </div>

              <div className="mt-4 flex items-start space-x-2 text-sm text-amber-400/80">
                <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>This will permanently remove this earning record from your database.</span>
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
                className="px-5 py-2.5 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 shadow-lg shadow-red-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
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

export default EarningsTable;
