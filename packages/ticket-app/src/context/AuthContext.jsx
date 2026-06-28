import { createContext, useContext, useState, useCallback } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

function parseJwt(token) {
  try {
    return JSON.parse(atob(token.split('.')[1]))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'))
  const [user, setUser] = useState(() => {
    const t = localStorage.getItem('token')
    return t ? parseJwt(t) : null
  })

  const login = useCallback(async (email, password) => {
    const { data } = await axios.post('/api/auth/login', { email, password })
    const { accessToken } = data
    localStorage.setItem('token', accessToken)
    setToken(accessToken)
    setUser(parseJwt(accessToken))
    return parseJwt(accessToken)
  }, [])

  const signup = useCallback(async (name, fname, email, password) => {
    const { data } = await axios.post('/api/auth/signup', { name, fname, email, password })
    const { accessToken } = data
    localStorage.setItem('token', accessToken)
    setToken(accessToken)
    setUser(parseJwt(accessToken))
    return parseJwt(accessToken)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ token, user, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
