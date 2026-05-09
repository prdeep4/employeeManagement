import api from '../api/api';

const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

const authService = {
  login,
};

export default authService;
