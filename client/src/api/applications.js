import api from './client';

const unwrap = (res) => res.data.data;

export const applicationsApi = {
  // Returns { data: [...], meta: { page, limit, total, totalPages } }
  list: (params) => api.get('/applications', { params }).then((res) => res.data),
  get: (id) => api.get(`/applications/${id}`).then(unwrap),
  create: (data) => api.post('/applications', data).then(unwrap),
  update: (id, data) => api.patch(`/applications/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/applications/${id}`).then(unwrap),
  stats: () => api.get('/applications/stats').then(unwrap),
  followUps: () => api.get('/applications/follow-ups').then(unwrap),
};
