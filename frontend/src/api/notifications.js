import api from './axios';

export const getNotifications = async () => {
  const response = await api.get('/notifications');
  return response.data;
};

export const markAllNotificationsRead = async () => {
  const response = await api.post('/notifications/read-all');
  return response.data;
};