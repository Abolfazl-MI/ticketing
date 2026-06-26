import { useState } from 'react'
import { getUser, getToken } from './lib/auth'
import AuthPage from './pages/AuthPage'
import AppPage from './pages/AppPage'

export default function App() {
  const [user, setUser] = useState(() => getUser())
  const [token, setToken] = useState(() => getToken())

  function onAuth() {
    setUser(getUser())
    setToken(getToken())
  }

  function onLogout() {
    setUser(null)
    setToken(null)
  }

  if (!user) return <AuthPage onAuth={onAuth} />
  return <AppPage user={user} token={token} onLogout={onLogout} />
}
