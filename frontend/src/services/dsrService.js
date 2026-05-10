import api from '../api/api';

const dsrService = {
  // Employee
  getMySubmissions: async () => {
    const response = await api.get('/dsr/my');
    return response.data;
  },

  createSubmission: async (payload) => {
    const response = await api.post('/dsr/my', payload);
    return response.data;
  },

  updateSubmission: async (id, payload) => {
    const response = await api.put(`/dsr/my/${id}`, payload);
    return response.data;
  },

  submitForApproval: async (id) => {
    const response = await api.post(`/dsr/my/${id}/submit`);
    return response.data;
  },

  deleteSubmission: async (id) => {
    await api.delete(`/dsr/my/${id}`);
  },

  // Manager
  getReviewQueue: async () => {
    const response = await api.get('/dsr/review');
    return response.data;
  },

  reviewSubmission: async (id, reviewPayload) => {
    const response = await api.put(`/dsr/review/${id}`, reviewPayload);
    return response.data;
  },

  // Admin (HR)
  getAdminSubmissions: async (params) => {
    const response = await api.get('/dsr/admin', { params });
    return response.data;
  },

  reviewSubmissionAsAdmin: async (id, reviewPayload) => {
    const response = await api.put(`/dsr/admin/review/${id}`, reviewPayload);
    return response.data;
  },

  // Shared
  getProjects: async () => {
    const response = await api.get('/dsr/projects');
    return response.data;
  },
};

export default dsrService;
