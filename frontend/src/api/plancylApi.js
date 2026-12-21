import apiClient from './client'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1'

export const plancylApi = {
  // Eventos y categorías
  getEvents: (params = {}) => apiClient.get('/events', { params }).then((r) => r.data),
  getEvent: (id) => apiClient.get(`/events/${id}`).then((r) => r.data.data ?? r.data),
  getEventIcsUrl: (id) => `${API_BASE}/events/${id}/ics`,
  getCategories: () => apiClient.get('/categories').then((r) => r.data.data ?? r.data),

  // Espacios culturales y reseñas
  getVenue: (id) => apiClient.get(`/venues/${id}`).then((r) => r.data.data ?? r.data),
  upsertReview: (venueId, payload) =>
    apiClient.post(`/venues/${venueId}/reviews`, payload).then((r) => r.data.data ?? r.data),
  deleteReview: (reviewId) => apiClient.delete(`/reviews/${reviewId}`).then((r) => r.data),

  // Autenticación y perfil
  login: (payload) => apiClient.post('/auth/login', payload).then((r) => r.data),
  register: (payload) => apiClient.post('/auth/register', payload).then((r) => r.data),
  logout: () => apiClient.post('/auth/logout').then((r) => r.data),
  getMe: () => apiClient.get('/auth/me').then((r) => r.data.data ?? r.data),
  updateMe: (payload) => apiClient.patch('/auth/me', payload).then((r) => r.data.data ?? r.data),

  // Mi Agenda
  getAgenda: () => apiClient.get('/agenda').then((r) => r.data),
  saveEvent: (eventId) => apiClient.post(`/agenda/${eventId}`).then((r) => r.data),
  unsaveEvent: (eventId) => apiClient.delete(`/agenda/${eventId}`).then((r) => r.data),
}
