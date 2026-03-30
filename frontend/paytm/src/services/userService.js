import api from './api';

export const userService = {
  // Get user balance
  getBalance: async () => {
    return await api.get('/user/balance');
  },

  // Get user details
  getUserDetails: async () => {
    return await api.get('/user/details');
  },

  // Update profile
  updateProfile: async (data) => {
    return await api.put('/user/profile', data);
  },

  // Get all users (for transfer)
  getAllUsers: async () => {
    return await api.get('/user/users');
  },

  // Search users
  searchUsers: async (query) => {
    return await api.get(`/user/search?q=${query}`);
  },
};