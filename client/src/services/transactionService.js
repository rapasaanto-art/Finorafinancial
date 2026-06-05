import api from './api.js'

export const transactionService = {
  getAll: (params) => api.get('/transactions', { params }),
  getOne: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  createFromAI: (text) => api.post('/transactions/ai-parse', { text }),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  delete: (id) => api.delete(`/transactions/${id}`),
  getSummary: (period) => api.get('/transactions/summary', { params: { period } }),
  getCategories: () => api.get('/transactions/categories'),
  bulkDelete: (ids) => api.post('/transactions/bulk-delete', { ids }),
}
