const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export async function api(path, { method='GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) {
    const msg = data?.detail || 'Request failed'
    throw new Error(msg)
  }
  return data
}
