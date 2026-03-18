// ============================================================
// context/AuthContext.jsx
// Global auth state, token management, axios interceptor
// ============================================================
import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'

const API = axios.create({
  baseURL:     (import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api',
  withCredentials: true,
})

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null)
  const [loading, setLoading] = useState(true)
  const refreshRef = useRef(null)

  // Store tokens in memory (not localStorage — XSS safe)
  const tokenRef = useRef({ accessToken: null, refreshToken: null })

  // ---- Axios request interceptor: attach access token ----
  useEffect(() => {
    const reqId = API.interceptors.request.use(config => {
      if (tokenRef.current.accessToken) {
        config.headers.Authorization = `Bearer ${tokenRef.current.accessToken}`
      }
      return config
    })

    // ---- Axios response interceptor: auto-refresh on 401 ----
    const resId = API.interceptors.response.use(
      res => res,
      async err => {
        const original = err.config
        if (err.response?.status === 401 && err.response?.data?.code === 'TOKEN_EXPIRED' && !original._retry) {
          original._retry = true
          try {
            const { data } = await API.post('/auth/refresh', {
              refreshToken: tokenRef.current.refreshToken,
            })
            setTokens(data.accessToken, data.refreshToken)
            original.headers.Authorization = `Bearer ${data.accessToken}`
            return API(original)
          } catch {
            clearAuth()
            window.location.href = '/login'
          }
        }
        return Promise.reject(err)
      }
    )

    return () => {
      API.interceptors.request.eject(reqId)
      API.interceptors.response.eject(resId)
    }
  }, [])

  function setTokens(access, refresh) {
    tokenRef.current = { accessToken: access, refreshToken: refresh }
  }

  function clearAuth() {
    tokenRef.current = { accessToken: null, refreshToken: null }
    setUser(null)
  }

  // ---- Bootstrap: try to refresh session on page load ----
  useEffect(() => {
    async function bootstrap() {
      // Check URL for OAuth tokens first (for Google Login)
      const params = new URLSearchParams(window.location.search)
      const urlAccess  = params.get('accessToken')
      const urlRefresh = params.get('refreshToken')
      if (urlAccess) {
        localStorage.setItem('token', urlAccess)
        localStorage.setItem('taskai-token', urlAccess)
        if (urlRefresh) localStorage.setItem('refreshToken', urlRefresh)
        window.history.replaceState({}, '', window.location.pathname)
      }

      // Try stored token — try multiple keys for compatibility
      const storedToken = localStorage.getItem('token') || localStorage.getItem('taskai-token')
      if (!storedToken) {
        setLoading(false)
        return
      }

      try {
        // Set tokens in bridge ref
        tokenRef.current = { 
          accessToken: storedToken, 
          refreshToken: localStorage.getItem('refreshToken') 
        }

        // Fetch real user data from backend
        const res  = await fetch((import.meta.env.VITE_API_URL || 'http://localhost:5000') + '/api/auth/me', {
          headers: { Authorization: `Bearer ${storedToken}` }
        })
        const data = await res.json()
        if (data.user) {
          setUser(data.user)
          localStorage.setItem('taskai-user', JSON.stringify(data.user))
          localStorage.setItem('user', JSON.stringify(data.user)) // legacy
        } else {
          // Token invalid — clear everything
          localStorage.removeItem('token')
          localStorage.removeItem('taskai-token')
          localStorage.removeItem('taskai-user')
          localStorage.removeItem('user')
          localStorage.removeItem('refreshToken')
        }
      } catch (err) {
        // Network error — use cached user if available
        const cached = localStorage.getItem('taskai-user') || localStorage.getItem('user')
        if (cached) {
          try { setUser(JSON.parse(cached)) } catch {}
        }
      } finally {
        setLoading(false)
      }
    }
    bootstrap()
  }, [])

  // ---- Register ----
  const register = useCallback(async ({ name, email, password }) => {
    const { data } = await API.post('/auth/register', { name, email, password })
    const { accessToken, refreshToken, token, user } = data
    const actualToken = accessToken || token
    
    setTokens(actualToken, refreshToken)
    localStorage.setItem('token', actualToken)
    localStorage.setItem('taskai-token', actualToken)
    localStorage.setItem('refreshToken', refreshToken || '')
    localStorage.setItem('taskai-user', JSON.stringify(user))
    localStorage.setItem('user', JSON.stringify(user)) // legacy
    setUser(user)
    return user
  }, [])

  // ---- Login ----
  const login = useCallback(async ({ email, password }) => {
    const { data } = await API.post('/auth/login', { email, password })
    const { accessToken, refreshToken, token, user } = data
    const actualToken = accessToken || token

    setTokens(actualToken, refreshToken)
    localStorage.setItem('token', actualToken)
    localStorage.setItem('taskai-token', actualToken)
    localStorage.setItem('refreshToken', refreshToken || '')
    localStorage.setItem('taskai-user', JSON.stringify(user))
    localStorage.setItem('user', JSON.stringify(user)) // legacy
    setUser(user)
    return user
  }, [])

  // ---- Google OAuth ----
  const loginWithGoogle = useCallback(() => {
    window.location.href = `${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/google`
  }, [])

  // ---- Logout ----
  const logout = useCallback(async () => {
    try { await API.post('/auth/logout') } catch {}
    localStorage.removeItem('token')
    localStorage.removeItem('taskai-token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('taskai-user')
    localStorage.removeItem('user')
    clearAuth()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, register, login, loginWithGoogle, logout, api: API }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

export { API }
