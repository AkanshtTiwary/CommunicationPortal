import api from './axios';

export const getConversations = async () => {
  const response = await api.get('/conversations');
  return response.data;
};

export const getMessages = async (userId) => {
  const response = await api.get(`/conversations/${userId}`);
  return response.data;
};

export const sendMessage = async (data) => {
  const response = await api.post('/messages', data);
  return response.data;
};