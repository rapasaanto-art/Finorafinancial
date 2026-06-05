import api from './api.js'

export const reportsService = {
  getMonthly: (year, month) => api.get('/reports/monthly', { params: { year, month } }),
  getWeekly: () => api.get('/reports/weekly'),
  getYearly: (year) => api.get('/reports/yearly', { params: { year } }),
  exportPDF: (params) => api.get('/reports/export/pdf', { params, responseType: 'blob' }),
  exportExcel: (params) => api.get('/reports/export/excel', { params, responseType: 'blob' }),
  exportCSV: (params) => api.get('/reports/export/csv', { params, responseType: 'blob' }),
}
