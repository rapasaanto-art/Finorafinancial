import api from './api.js'

export const remindersService = {
  getAll: () => api.get('/reminders'),
  create: (data) => api.post('/reminders', data),
  update: (id, data) => api.put(`/reminders/${id}`, data),
  markPaid: (id) => api.put(`/reminders/${id}/paid`),
  delete: (id) => api.delete(`/reminders/${id}`),
}
