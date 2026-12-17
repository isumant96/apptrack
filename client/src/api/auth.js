import api from './client';

export const authApi = {
  register: (data) => api.post('/auth/register', data).then((res) => res.data.data),
  login: (credentials) => api.post('/auth/login', credentials).then((res) => res.data.data),
  me: () => api.get('/auth/me').then((res) => res.data.data),
};
