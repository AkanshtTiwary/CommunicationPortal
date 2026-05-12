import api from './axios';

export const getUpdates = async (params = {}) => {
  const response = await api.get('/updates', { params });
  return response.data;
};

export const createUpdate = async (data) => {
  const response = await api.post('/updates', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
};

export const deleteUpdate = async (id) => {
  const response = await api.delete(`/updates/${id}`);
  return response.data;
};