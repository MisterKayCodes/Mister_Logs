import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

export const todayApi = {
  getToday: () => api.get('/today').then((r) => r.data),
  toggle: (id) => api.post(`/activities/${id}/toggle`).then((r) => r.data),
}

export const activitiesApi = {
  list: () => api.get('/activities').then((r) => r.data),
  create: (payload) => api.post('/activities', payload).then((r) => r.data),
  remove: (id) => api.delete(`/activities/${id}`).then((r) => r.data),
  exportUrl: (format = 'csv', scope = 'activities') =>
    `/api/activities/export?format=${format}&scope=${scope}`,
}

export const financeApi = {
  list: (params = {}) =>
    api.get('/finance/transactions', { params }).then((r) => r.data),
  create: (payload) => api.post('/finance/transactions', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/finance/transactions/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/finance/transactions/${id}`).then((r) => r.data),
  exportUrl: (format = 'csv') => `/api/finance/export?format=${format}`,
}

export const notesApi = {
  list: () => api.get('/notes').then((r) => r.data),
  create: (payload) => api.post('/notes', payload).then((r) => r.data),
  update: (id, payload) => api.patch(`/notes/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/notes/${id}`).then((r) => r.data),
  exportUrl: (format = 'txt') => `/api/notes/export?format=${format}`,
}
