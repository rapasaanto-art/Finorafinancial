import React, { createContext, useContext, useState, useEffect } from 'react'
import { authApi } from '../api/index.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('finora_token')
    if (!token) { setLoading(false); return }

    authApi.getMe()
      .then(data => setUser(data.user))
      .catch(() => localStorage.removeItem('finora_token'))
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password) => {
    const data = await authApi.login(email, password)
    localStorage.setItem('finora_token', data.token)
    setUser(data.user)
    return data
  }

  const register = async (name, email, password) => {
    const data = await authApi.register(name, email, password)
    localStorage.setItem('finora_token', data.token)
    setUser(data.user)
    return data
  }

  const logout = () => {
    localStorage.removeItem('finora_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuthContext() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuthContext must be inside AuthProvider')
  return ctx
}
