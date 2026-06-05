import api from './client'

// ── Auth ──────────────────────────────────────────────────────
export const authApi = {
  register:       (name, email, password) => api.post('/auth/register', { name, email, password }),
  login:          (email, password)       => api.post('/auth/login',    { email, password }),
  getMe:          ()                      => api.get('/auth/me'),
  updateProfile:  (data)                  => api.put('/auth/profile', data),
  changePassword: (data)                  => api.put('/auth/password', data),
}

// ── Transactions ──────────────────────────────────────────────
export const transactionsApi = {
  getAll:     (params)     => api.get('/transactions', { params }),
  getOne:     (id)         => api.get(`/transactions/${id}`),
  getSummary: (period)     => api.get('/transactions/summary', { params: { period } }),
  getTrend:   (months = 6) => api.get('/transactions/trend', { params: { months } }),
  create:     (data)       => api.post('/transactions', data),
  aiParse:    (text)       => api.post('/transactions/ai-parse', { text }),
  update:     (id, data)   => api.put(`/transactions/${id}`, data),
  delete:     (id)         => api.delete(`/transactions/${id}`),
  bulkDelete: (ids)        => api.post('/transactions/bulk-delete', { ids }),
}

// ── Budgets ───────────────────────────────────────────────────
export const budgetsApi = {
  getAll:    ()         => api.get('/budgets'),
  getStatus: ()         => api.get('/budgets/status'),
  create:    (data)     => api.post('/budgets', data),
  update:    (id, data) => api.put(`/budgets/${id}`, data),
  delete:    (id)       => api.delete(`/budgets/${id}`),
}

// ── Goals ─────────────────────────────────────────────────────
export const goalsApi = {
  getAll:   ()           => api.get('/goals'),
  create:   (data)       => api.post('/goals', data),
  update:   (id, data)   => api.put(`/goals/${id}`, data),
  addFunds: (id, amount) => api.post(`/goals/${id}/fund`, { amount }),
  delete:   (id)         => api.delete(`/goals/${id}`),
}

// ── Reminders ─────────────────────────────────────────────────
export const remindersApi = {
  getAll:   ()         => api.get('/reminders'),
  create:   (data)     => api.post('/reminders', data),
  update:   (id, data) => api.put(`/reminders/${id}`, data),
  markPaid: (id)       => api.put(`/reminders/${id}/paid`),
  delete:   (id)       => api.delete(`/reminders/${id}`),
}

// ── AI ────────────────────────────────────────────────────────
export const aiApi = {
  parse:       (text)     => api.post('/ai/parse', { text }),
  getAnalysis: ()         => api.get('/ai/analysis'),
  getScore:    ()         => api.get('/ai/score'),
  getInsights: ()         => api.get('/ai/insights'),
  chat:        (message)  => api.post('/ai/chat', { message }),
  scanReceipt: (formData) => api.post('/ai/ocr', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
}

// ── Reports ───────────────────────────────────────────────────
export const reportsApi = {
  getMonthly: (year, month) => api.get('/reports/monthly', { params: { year, month } }),
  getWeekly:  ()            => api.get('/reports/weekly'),
  getYearly:  (year)        => api.get('/reports/yearly',  { params: { year } }),
  exportCSV:  (params)      => api.get('/reports/export/csv',   { params, responseType: 'blob' }),
  exportXLSX: (params)      => api.get('/reports/export/excel', { params, responseType: 'blob' }),
  exportPDF:  (params)      => api.get('/reports/export/pdf',   { params, responseType: 'blob' }),
}
