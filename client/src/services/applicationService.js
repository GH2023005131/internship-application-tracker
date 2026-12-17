import api from './api';

export const getApplications = async (params = {}) => {
  const { data } = await api.get('/applications', { params });
  return data.data;
};

export const getApplication = async (id) => {
  const { data } = await api.get(`/applications/${id}`);
  return data.data;
};

export const createApplication = async (payload) => {
  const { data } = await api.post('/applications', payload);
  return data.data;
};

export const updateApplication = async (id, payload) => {
  const { data } = await api.put(`/applications/${id}`, payload);
  return data.data;
};

export const deleteApplication = async (id) => {
  await api.delete(`/applications/${id}`);
};

export const getDashboardStats = async () => {
  const { data } = await api.get('/applications/dashboard');
  return data.data;
};
