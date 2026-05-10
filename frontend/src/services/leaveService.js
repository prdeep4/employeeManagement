import api from '../api/api';

const leaveService = {
  // Employee
  getMyRequests: async () => {
    const response = await api.get('/leaves/my');
    return response.data;
  },

  createMyRequest: async (body) => {
    const response = await api.post('/leaves/my', body);
    return response.data;
  },

  updateMyRequest: async (id, body) => {
    const response = await api.put(`/leaves/my/${id}`, body);
    return response.data;
  },

  cancelMyRequest: async (id) => {
    const response = await api.delete(`/leaves/my/${id}`);
    return response.data;
  },

  getMyBalances: async (params) => {
    const response = await api.get('/leaves/my-balances', { params });
    return response.data;
  },

  // Manager
  getReviewQueue: async () => {
    const response = await api.get('/leaves/review');
    return response.data;
  },

  reviewRequest: async (id, body) => {
    const response = await api.put(`/leaves/review/${id}`, body);
    return response.data;
  },

  // HR
  getAllRequests: async (params) => {
    const response = await api.get('/leaves/admin', { params });
    return response.data;
  },

  // Leave types
  getLeaveTypes: async (params) => {
    const response = await api.get('/leaves/types', { params });
    return response.data;
  },

  getLeaveType: async (id) => {
    const response = await api.get(`/leaves/types/${id}`);
    return response.data;
  },

  createLeaveType: async (body) => {
    const response = await api.post('/leaves/types', body);
    return response.data;
  },

  updateLeaveType: async (id, body) => {
    const response = await api.put(`/leaves/types/${id}`, body);
    return response.data;
  },

  deleteLeaveType: async (id) => {
    const response = await api.delete(`/leaves/types/${id}`);
    return response.data;
  },

  // Balances
  getBalances: async (params) => {
    const response = await api.get('/leaves/balances', { params });
    return response.data;
  },

  createBalance: async (body) => {
    const response = await api.post('/leaves/balances', body);
    return response.data;
  },

  updateBalance: async (id, body) => {
    const response = await api.put(`/leaves/balances/${id}`, body);
    return response.data;
  },
};

export default leaveService;
