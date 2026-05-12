import api from './axios';

export const getMeetings = async (params = {}) => {
  const response = await api.get('/meetings', { params });
  return response.data;
};

export const createMeeting = async (data) => {
  const response = await api.post('/meetings', data);
  return response.data;
};

export const confirmMeeting = async (id, time) => {
  const response = await api.put(`/meetings/${id}/confirm`, { confirmed_time: time });
  return response.data;
};

export const completeMeeting = async (id, notes) => {
  const response = await api.put(`/meetings/${id}/complete`, { notes });
  return response.data;
};

export const cancelMeeting = async (id) => {
  const response = await api.put(`/meetings/${id}/cancel`);
  return response.data;
};