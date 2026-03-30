import api from './api';

export const transactionService = {
  // Transfer money
  transfer: async (data) => {
    return await api.post('/user/transfer', data);
  },

  // Get transaction history
  getTransactions: async (page = 1, limit = 20) => {
    return await api.get(`/transactions?page=${page}&limit=${limit}`);
  },

  // Get transaction details
  getTransactionDetails: async (id) => {
    return await api.get(`/transactions/${id}`);
  },

  // Export transactions as CSV
  exportTransactions: async () => {
    const response = await api.get('/transactions/export/csv', {
      responseType: 'blob',
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'transactions.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // Get transaction stats
  getTransactionStats: async () => {
    return await api.get('/transactions/stats');
  },
};