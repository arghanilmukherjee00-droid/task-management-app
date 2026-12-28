const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '')
const TOKEN_KEY = 'devsync_auth_token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function clearToken() {
  setToken(null)
}

export class ApiError extends Error {
  constructor(message, status, isNetworkError = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.isNetworkError = isNetworkError
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {}
  const token = getToken()

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth && token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(
      'Unable to reach the FastAPI server at http://127.0.0.1:8000. Make sure the backend is running.',
      0,
      true,
    )
  }

  if (response.status === 204) {
    return null
  }

  const contentType = response.headers.get('content-type') || ''
  let data = null

  if (contentType.includes('application/json')) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  } else {
    const text = await response.text()
    data = text || null
  }

  if (!response.ok) {
    // Vite returns 500/502/504 with non-JSON body when backend server is down
    if (
      (response.status === 500 || response.status === 502 || response.status === 504) &&
      !contentType.includes('application/json')
    ) {
      throw new ApiError(
        'Cannot connect to the backend API (http://127.0.0.1:8000). Start it with: uvicorn main:app --reload',
        response.status,
        true,
      )
    }

    let message = `Request failed (${response.status})`
    if (data && typeof data === 'object') {
      if (typeof data.detail === 'string') {
        message = data.detail
      } else if (Array.isArray(data.detail) && data.detail.length > 0) {
        message = data.detail
          .map((item) => {
            const loc = Array.isArray(item.loc) ? item.loc.filter((l) => l !== 'body').join('.') : ''
            return loc ? `${loc}: ${item.msg}` : item.msg
          })
          .join(', ')
      }
    } else if (typeof data === 'string' && data.trim()) {
      message = data.trim()
    }

    throw new ApiError(message, response.status, false)
  }

  return data
}

export const authApi = {
  // POST /users/register
  register(payload) {
    return request('/users/register', {
      method: 'POST',
      body: {
        name: payload.name.trim(),
        username: payload.username.trim(),
        password: payload.password,
        email: payload.email.trim(),
        mobile: payload.mobile.trim(),
      },
      auth: false,
    })
  },

  // POST /users/login
  login(payload) {
    return request('/users/login', {
      method: 'POST',
      body: {
        username: payload.username.trim(),
        password: payload.password,
      },
      auth: false,
    })
  },

  // GET /users/is_auth
  me() {
    return request('/users/is_auth', { method: 'GET', auth: true })
  },
}

export const tasksApi = {
  // GET /tasks/all_tasks
  list() {
    return request('/tasks/all_tasks', { method: 'GET' })
  },

  // GET /tasks/one_task/{task_id}
  getById(taskId) {
    return request(`/tasks/one_task/${encodeURIComponent(taskId)}`, { method: 'GET' })
  },

  // POST /tasks/create
  create(payload) {
    return request('/tasks/create', {
      method: 'POST',
      body: {
        title: payload.title.trim(),
        description: payload.description.trim(),
        is_completed: Boolean(payload.is_completed),
      },
    })
  },

  // PUT /tasks/update_task/{task_id}
  update(taskId, payload) {
    return request(`/tasks/update_task/${encodeURIComponent(taskId)}`, {
      method: 'PUT',
      body: {
        title: payload.title.trim(),
        description: payload.description.trim(),
        is_completed: Boolean(payload.is_completed),
      },
    })
  },

  // DELETE /tasks/delete_task/{task_id}
  remove(taskId) {
    return request(`/tasks/delete_task/${encodeURIComponent(taskId)}`, {
      method: 'DELETE',
    })
  },
}
