import api from './axios';

// Dashboard
export const getDashboard = async () => {
  const response = await api.get('/dashboard');
  return response.data;
};

// Users
export const getUsers = async (params = {}) => {
  const response = await api.get('/admin/users', { params });
  // Also try /users for non-admin roles
  return response.data;
};

export const createUser = async (data) => {
  const response = await api.post('/admin/users', data);
  return response.data;
};

export const updateUser = async (id, data) => {
  const response = await api.put(`/admin/users/${id}`, data);
  return response.data;
};

export const deleteUser = async (id) => {
  const response = await api.delete(`/admin/users/${id}`);
  return response.data;
};

// Students
export const getStudents = async (params = {}) => {
  const response = await api.get('/admin/students', { params });
  return response.data;
};

export const createStudent = async (data) => {
  const response = await api.post('/admin/students', data);
  return response.data;
};

export const assignParent = async (studentId, data) => {
  const response = await api.post(`/admin/students/${studentId}/assign-parent`, data);
  return response.data;
};

export const assignTeacher = async (studentId, data) => {
  const response = await api.post(`/admin/students/${studentId}/assign-teacher`, data);
  return response.data;
};