import axios from 'axios'

/**
 * Base URL logic:
 * - Development: '/api' → proxied by Vite to localhost:5000
 * - Production:  VITE_API_URL/api → direct to Railway/Render backend
 */
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api'

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30_000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('finora_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('finora_token')
      if (!['/', '/login', '/register'].includes(window.location.pathname)) {
        window.location.href = '/login'
      }
    }
    const message =
      err.response?.data?.message ||
      err.response?.data?.error   ||
      (err.code === 'ERR_NETWORK' ? 'Network error — backend tidak dapat dijangkau' : err.message) ||
      'Terjadi kesalahan'
    return Promise.reject(new Error(message))
  }
)

export default api
