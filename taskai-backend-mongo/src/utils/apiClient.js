// ============================================================
// BONUS FILE: frontend/src/utils/apiClient.js
// Drop this into your React frontend (taskai/src/utils/apiClient.js)
//
// This replaces the mock data in AppContext.jsx with real API calls.
// It automatically attaches the JWT token to every request.
//
// Usage example:
//   import api from './apiClient'
//   const { tasks } = await api.get('/tasks?project_id=1')
//   const { task }  = await api.post('/tasks', { title: 'New task', priority: 'high' })
// ============================================================

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// ---- Token management ----
// Stores the JWT token in localStorage (persists across page refreshes)
const tokenKey = 'taskai_token'

export const tokenStore = {
  get:    ()      => localStorage.getItem(tokenKey),
  set:    (token) => localStorage.setItem(tokenKey, token),
  clear:  ()      => localStorage.removeItem(tokenKey),
}

// ---- Core fetch wrapper ----
// Adds auth header, handles JSON parsing, and throws on error responses
async function request(method, path, body = null) {
  const token = tokenStore.get()

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }

  const config = {
    method: method.toUpperCase(),
    headers,
    ...(body ? { body: JSON.stringify(body) } : {}),
  }

  const response = await fetch(`${BASE_URL}${path}`, config)
  const data = await response.json()

  // Throw an error for non-2xx responses so callers can catch them
  if (!response.ok) {
    const error = new Error(data.error || `HTTP ${response.status}`)
    error.status  = response.status
    error.details = data.details
    throw error
  }

  return data
}

// ---- Convenience methods ----
const api = {
  get:    (path)         => request('GET',    path),
  post:   (path, body)   => request('POST',   path, body),
  put:    (path, body)   => request('PUT',    path, body),
  delete: (path)         => request('DELETE', path),
  patch:  (path, body)   => request('PATCH',  path, body),
}

// ============================================================
// TYPED API METHODS
// Use these instead of raw api.get/post for better code clarity
// ============================================================

// ---- Auth ----
export const authAPI = {
  register: (data)     => api.post('/auth/register', data),
  login:    (data)     => api.post('/auth/login',    data),
  me:       ()         => api.get('/auth/me'),
  logout:   ()         => api.post('/auth/logout'),
  update:   (data)     => api.put('/auth/me',        data),
}

// ---- Tasks ----
export const tasksAPI = {
  getAll:        (params = {}) => api.get('/tasks?' + new URLSearchParams(params).toString()),
  getOne:        (id)          => api.get(`/tasks/${id}`),
  create:        (data)        => api.post('/tasks', data),
  update:        (id, data)    => api.put(`/tasks/${id}`, data),
  delete:        (id)          => api.delete(`/tasks/${id}`),
  move:          (id, status)  => api.put(`/tasks/${id}/move`, { status }),
  addSubtask:    (id, title)   => api.post(`/tasks/${id}/subtasks`, { title }),
  toggleSubtask: (taskId, subId) => api.put(`/tasks/${taskId}/subtasks/${subId}`),
  addComment:    (id, text)    => api.post(`/tasks/${id}/comments`, { text }),
}

// ---- Team ----
export const teamAPI = {
  getAll:  (projectId) => api.get(`/team?project_id=${projectId}`),
  getOne:  (id)        => api.get(`/team/${id}`),
  update:  (id, data)  => api.put(`/team/${id}`, data),
}

// ---- Projects ----
export const projectsAPI = {
  getAll:  ()          => api.get('/projects'),
  getOne:  (id)        => api.get(`/projects/${id}`),
  create:  (data)      => api.post('/projects', data),
  update:  (id, data)  => api.put(`/projects/${id}`, data),
  delete:  (id)        => api.delete(`/projects/${id}`),
}

// ---- Messages ----
export const messagesAPI = {
  getChannels: (projectId) => api.get(`/messages/channels?project_id=${projectId}`),
  getMessages: (channelId, limit = 50) => api.get(`/messages?channel_id=${channelId}&limit=${limit}`),
  send:        (data)      => api.post('/messages', data),
}

// ---- Documents ----
export const documentsAPI = {
  getAll: (projectId) => api.get(`/documents?project_id=${projectId}`),

  // File upload uses FormData (not JSON) so we handle it separately
  upload: async (file, projectId) => {
    const token = tokenStore.get()
    const formData = new FormData()
    formData.append('file', file)
    formData.append('project_id', projectId)

    const response = await fetch(`${BASE_URL}/documents`, {
      method:  'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body:    formData,   // Don't set Content-Type — browser sets it with boundary
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error)
    return data
  },

  delete: (id) => api.delete(`/documents/${id}`),
}

// ---- AI ----
export const aiAPI = {
  createTask:      (description, projectId) => api.post('/ai/create-task', { description, project_id: projectId }),
  getInsights:     (projectId) => api.post('/ai/insights', { project_id: projectId }),
  chat:            (messages, projectId) => api.post('/ai/chat', { messages, project_id: projectId }),
  generateSubtasks:(taskId, title, desc) => api.post('/ai/subtasks', { task_id: taskId, title, description: desc }),
  distribute:      (projectId) => api.post('/ai/distribute', { project_id: projectId }),
  analyseDocument: (docId, text, name) => api.post('/ai/analyse-document', { document_id: docId, text_content: text, document_name: name }),
}

// ---- Analytics ----
export const analyticsAPI = {
  overview: (projectId) => api.get(`/analytics/overview?project_id=${projectId}`),
}

// ============================================================
// SOCKET.IO CLIENT SETUP
// Add socket.io-client to your frontend: npm install socket.io-client
//
// Usage in a component:
//   import { createSocket } from './apiClient'
//   const socket = createSocket()
//   socket.emit('join_project', { project_id: 1 })
//   socket.on('new_message', (msg) => console.log(msg))
// ============================================================
export function createSocket() {
  // Dynamically import socket.io-client only when needed
  const { io } = require('socket.io-client')  // npm install socket.io-client

  const socket = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
    auth: { token: tokenStore.get() },   // Send JWT for authentication
    transports: ['websocket'],            // Prefer WebSocket over long-polling
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionAttempts: 5,
  })

  socket.on('connect', () => console.log('✅ Socket connected'))
  socket.on('disconnect', (reason) => console.log('🔌 Socket disconnected:', reason))
  socket.on('connect_error', (err) => console.error('Socket error:', err.message))

  return socket
}

export default api
