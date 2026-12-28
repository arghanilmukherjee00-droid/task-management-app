import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ApiError, authApi, clearToken, getToken, setToken } from '../api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [serverError, setServerError] = useState(null)

  const checkAuth = useCallback(async () => {
    const token = getToken()
    if (!token) {
      setUser(null)
      setServerError(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setServerError(null)
    try {
      const profile = await authApi.me()
      setUser(profile)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearToken()
        setUser(null)
      } else if (err instanceof ApiError && err.isNetworkError) {
        setServerError(err.message)
      } else {
        clearToken()
        setUser(null)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  const login = useCallback(async ({ username, password }) => {
    const data = await authApi.login({ username, password })
    if (!data?.token) {
      throw new Error('Login succeeded but no token was returned by the server.')
    }
    setToken(data.token)
    setServerError(null)
    const profile = await authApi.me()
    setUser(profile)
    return profile
  }, [])

  const register = useCallback(async (payload) => {
    return authApi.register(payload)
  }, [])

  const logout = useCallback(() => {
    clearToken()
    setUser(null)
    setServerError(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        serverError,
        login,
        register,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
