import api from '../api/api';

const getProfile = async (userId) => {
  const response = await api.get(`/profile/${userId}`);
  return response.data;
};

const updatePersonalDetail = async (userId, data) => {
  const response = await api.put(`/profile/${userId}/personal`, data);
  return response.data;
};

const updatePresentDetail = async (userId, data) => {
  const response = await api.put(`/profile/${userId}/present`, data);
  return response.data;
};

const updateEducationDetails = async (userId, data) => {
  const response = await api.put(`/profile/${userId}/education`, data);
  return response.data;
};

const updateExperienceDetails = async (userId, data) => {
  const response = await api.put(`/profile/${userId}/experience`, data);
  return response.data;
};

const profileService = {
  getProfile,
  updatePersonalDetail,
  updatePresentDetail,
  updateEducationDetails,
  updateExperienceDetails,
};

export default profileService;
