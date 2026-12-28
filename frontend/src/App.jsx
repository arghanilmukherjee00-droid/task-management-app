import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, ServerCrash } from 'lucide-react'
import { AuthPage } from './components/AuthPage.jsx'
import { Dashboard } from './components/Dashboard.jsx'
import { ToastContainer } from './components/Toast.jsx'
import { useAuth } from './context/AuthContext.jsx'

const THEME_KEY = 'devsync_theme'

export default function App() {
  const { user, loading, serverError, checkAuth, logout } = useAuth()
  const [toasts, setToasts] = useState([])
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // ignore storage errors
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const pushToast = useCallback(
    ({ type = 'info', title, message }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      setToasts((prev) => [...prev, { id, type, title, message }])
      window.setTimeout(() => dismissToast(id), 4000)
    },
    [dismissToast],
  )

  if (loading) {
    return (
      <div className="fullscreen-center">
        <span className="spinner lg" />
        <p style={{ margin: 0, fontSize: 14, color: 'var(--text-muted)' }}>
          Checking your session...
        </p>
      </div>
    )
  }

  if (serverError && !user) {
    return (
      <div className="fullscreen-center">
        <div className="empty-icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
          <ServerCrash size={26} />
        </div>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Backend server unreachable</h2>
        <p style={{ margin: 0, maxWidth: 440, fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.55 }}>
          {serverError}
        </p>
        <div className="alert alert-warning">
          <span>
            Start FastAPI in your project root: <code>uvicorn main:app --reload</code>
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
          <button type="button" className="btn btn-primary" onClick={checkAuth}>
            <RefreshCw size={15} />
            Retry Connection
          </button>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Go to Sign In
          </button>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </div>
    )
  }

  return (
    <>
      {user ? (
        <Dashboard theme={theme} onToggleTheme={toggleTheme} onToast={pushToast} />
      ) : (
        <AuthPage theme={theme} onToggleTheme={toggleTheme} onToast={pushToast} />
      )}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  )
}
