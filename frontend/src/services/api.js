import axios from 'axios'

const BASE = import.meta.env.VITE_API_BASE_URL || ''

const api = axios.create({
  baseURL: `${BASE}/api`,
})

// Inject auth token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ml_token')
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }
  return config
})

// On 401, clear token and force re-login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ml_token')
      window.location.reload()
    }
    return Promise.reject(err)
  }
)

export const todayApi = {
  getToday: () => api.get('/today').then((r) => r.data),
  toggle: (id) => api.post(`/activities/${id}/toggle`).then((r) => r.data),
}

export const activitiesApi = {
  list: () => api.get('/activities').then((r) => r.data),
  stats: (period = 'all') => api.get(`/activities/stats?period=${period}`).then((r) => r.data),
  create: (payload) => api.post('/activities', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/activities/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/activities/${id}`).then((r) => r.data),
  exportUrl: (format = 'csv', scope = 'activities') =>
    `${BASE}/api/activities/export?format=${format}&scope=${scope}`,
}

export const financeApi = {
  list: (params = {}) =>
    api.get('/finance/transactions', { params }).then((r) => r.data),
  create: (payload) => api.post('/finance/transactions', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/finance/transactions/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/finance/transactions/${id}`).then((r) => r.data),
  exportUrl: (format = 'csv') => `${BASE}/api/finance/export?format=${format}`,
  // purchase items
  listItems: (txId) => api.get(`/finance/transactions/${txId}/items`).then((r) => r.data),
  addItem: (txId, payload) => api.post(`/finance/transactions/${txId}/items`, payload).then((r) => r.data),
  removeItem: (txId, itemId) => api.delete(`/finance/transactions/${txId}/items/${itemId}`).then((r) => r.data),
  // balances & reconcile
  getBalances: (period = 'today') => api.get('/finance/balances', { params: { period } }).then((r) => r.data),
  setOpening: (payload) => api.post('/finance/balances/opening', payload).then((r) => r.data),
  reconcile: (payload) => api.post('/finance/balances/reconcile', payload).then((r) => r.data),
}

export const notesApi = {
  list: (folder = '') =>
    api.get('/notes', { params: folder ? { folder } : {} }).then((r) => r.data),
  create: (payload) => api.post('/notes', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/notes/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/notes/${id}`).then((r) => r.data),
  exportUrl: (format = 'txt') => `${BASE}/api/notes/export?format=${format}`,
  listFolders: () => api.get('/notes/folders').then((r) => r.data),
  createFolder: (name) => api.post('/notes/folders', { name }).then((r) => r.data),
  renameFolder: (id, name) => api.patch(`/notes/folders/${id}`, { name }).then((r) => r.data),
  deleteFolder: (id) => api.delete(`/notes/folders/${id}`).then((r) => r.data),
}
