const API_BASE = '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body = null) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : null,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }

  return res.json()
}

export const auth = {
  register: (data) => request('POST', '/auth/register', data),
  login: (data) => request('POST', '/auth/login', data),
  me: () => request('GET', '/auth/me'),
}

export const boards = {
  create: (data) => request('POST', '/boards', data),
  list: () => request('GET', '/boards'),
  get: (id) => request('GET', `/boards/${id}`),
  invite: (boardId, data) => request('POST', `/boards/${boardId}/members`, data),
  removeMember: (boardId, userId) => request('DELETE', `/boards/${boardId}/members/${userId}`),
}

export const lists = {
  create: (data) => request('POST', '/lists', data),
  update: (id, data) => request('PATCH', `/lists/${id}`, data),
  delete: (id) => request('DELETE', `/lists/${id}`),
}

export const tasks = {
  create: (data) => request('POST', '/tasks', data),
  update: (id, data) => request('PATCH', `/tasks/${id}`, data),
  delete: (id) => request('DELETE', `/tasks/${id}`),
}
