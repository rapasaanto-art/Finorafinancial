import api from './api.js'

export const aiService = {
  parseText: (text) => api.post('/ai/parse', { text }),
  getAnalysis: () => api.get('/ai/analysis'),
  getInsights: () => api.get('/ai/insights'),
  getFinancialScore: () => api.get('/ai/score'),
  getPredictions: () => api.get('/ai/predictions'),
  scanReceipt: (formData) => api.post('/ai/ocr', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  chat: (message, history) => api.post('/ai/chat', { message, history }),
}
