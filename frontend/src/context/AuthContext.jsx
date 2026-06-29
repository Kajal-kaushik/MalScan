import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [token, setToken] = useState(() => sessionStorage.getItem('ms_tok'))
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    if (!token) { setLoading(false); return }
    try {
      const { data } = await api.get('/user/profile', { headers: { Authorization: `Bearer ${token}` } })
      setUser(data)
    } catch { sessionStorage.removeItem('ms_tok'); setToken(null) }
    finally { setLoading(false) }
  }, [token])

  useEffect(() => { loadUser() }, [loadUser])

  const login = async (email, password) => {
    const form = new URLSearchParams()
    form.append('username', email); form.append('password', password)
    const { data } = await api.post('/auth/login', form, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
    sessionStorage.setItem('ms_tok', data.access_token)
    setToken(data.access_token); setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password })
    sessionStorage.setItem('ms_tok', data.access_token)
    setToken(data.access_token); setUser(data.user)
    return data
  }

  const logout = () => { setUser(null); setToken(null); sessionStorage.removeItem('ms_tok') }
  const refresh = async () => {
    try { const { data } = await api.get('/user/profile'); setUser(data) } catch {}
  }

  return <Ctx.Provider value={{ user, token, loading, login, register, logout, refresh, isAuth: !!token }}>{children}</Ctx.Provider>
}

export const useAuth = () => { const c = useContext(Ctx); if (!c) throw new Error('useAuth outside provider'); return c }
