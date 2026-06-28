import { jwtDecode } from 'jwt-decode'

export function saveAuth(token) {
  localStorage.setItem('token', token)
}

export function clearAuth() {
  localStorage.removeItem('token')
}

export function getUser() {
  const token = localStorage.getItem('token')
  if (!token) return null
  try {
    const payload = jwtDecode(token)
    if (payload.exp * 1000 < Date.now()) { clearAuth(); return null }
    return { id: payload.sub, email: payload.email, role: payload.role }
  } catch {
    return null
  }
}

export function getToken() {
  return localStorage.getItem('token')
}
