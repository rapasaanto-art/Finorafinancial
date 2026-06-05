import api from './api.js'

export const goalsService = {
  getAll: () => api.get('/goals'),
  create: (data) => api.post('/goals', data),
  update: (id, data) => api.put(`/goals/${id}`, data),
  addFunds: (id, amount) => api.post(`/goals/${id}/fund`, { amount }),
  delete: (id) => api.delete(`/goals/${id}`),
}
