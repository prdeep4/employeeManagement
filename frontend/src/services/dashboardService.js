import api from '../api/api';

const getSummary = async (params) => {
  const response = await api.get('/dashboard/summary', { params });
  return response.data;
};

const dashboardService = {
  getSummary,
};

export default dashboardService;
