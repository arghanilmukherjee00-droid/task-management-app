import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Moon,
  Phone,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
  UserCircle2,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export function AuthPage({ theme, onToggleTheme, onToast }) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  const [loginForm, setLoginForm] = useState({ username: '', password: '' })
  const [registerForm, setRegisterForm] = useState({
    name: '',
    username: '',
    email: '',
    mobile: '',
    password: '',
  })

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setSuccessMsg('')
    setShowPassword(false)
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (!loginForm.username.trim() || !loginForm.password) {
      setError('Please enter both your username and password.')
      return
    }

    setSubmitting(true)
    try {
      const profile = await login(loginForm)
      onToast({
        type: 'success',
        title: `Welcome back, ${profile.name || profile.username}!`,
        message: 'Your tasks are synced and ready.',
      })
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    const { name, username, email, mobile, password } = registerForm
    if (!name.trim() || !username.trim() || !email.trim() || !mobile.trim() || !password) {
      setError('All fields are required to create your account.')
      return
    }

    setSubmitting(true)
    try {
      const created = await register(registerForm)
      const createdUsername = created?.username || username.trim()
      setLoginForm({ username: createdUsername, password: '' })
      setRegisterForm({ name: '', username: '', email: '', mobile: '', password: '' })
      setMode('login')
      setShowPassword(false)
      setSuccessMsg(
        `Account created for @${createdUsername}! A confirmation email is being sent to ${created?.email || email.trim()}. Please sign in below.`,
      )
      onToast({
        type: 'success',
        title: 'Registration successful',
        message: 'Welcome email queued via DevSync.',
      })
    } catch (err) {
      setError(err.message || 'Could not create your account.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-brand-panel">
        <div className="brand-mark">
          <span className="brand-logo">
            <CheckSquare size={20} strokeWidth={2.5} />
          </span>
          <span>DevSync Tasks</span>
        </div>

        <div className="auth-hero">
          <div className="auth-eyebrow">
            <Sparkles size={13} />
            FastAPI Task Workspace
          </div>
          <h1>Stay focused. Ship every task on time.</h1>
          <p>
            A clean personal task manager backed by JWT authentication, scoped user workspaces,
            and instant CRUD syncing.
          </p>

          <div className="feature-list">
            <div className="feature-item">
              <span className="feature-icon">
                <ShieldCheck size={18} />
              </span>
              <div>
                <h3>Protected JWT Sessions</h3>
                <p>Sign in securely to access your own private task list verified via Bearer auth.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">
                <CheckSquare size={18} />
              </span>
              <div>
                <h3>Complete Task Lifecycle</h3>
                <p>Create, inspect by ID, update titles &amp; descriptions, toggle status, or delete anytime.</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">
                <Mail size={18} />
              </span>
              <div>
                <h3>Automated Welcome Emails</h3>
                <p>New accounts receive a background registration confirmation powered by DevSync.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-footer-note">Connected to your FastAPI backend (/users &amp; /tasks)</div>
      </aside>

      <section className="auth-form-panel">
        <button
          type="button"
          className="icon-btn bordered auth-theme-toggle"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        <div className="auth-card">
          <div className="auth-mobile-brand">
            <span className="brand-logo">
              <CheckSquare size={20} strokeWidth={2.5} />
            </span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 17 }}>DevSync Tasks</div>
              <div className="brand-subtitle">Task Manager App</div>
            </div>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Create Account
            </button>
          </div>

          {mode === 'login' ? (
            <>
              <div className="auth-card-header">
                <h2>Welcome back</h2>
                <p>Sign in with your username and password to manage your tasks.</p>
              </div>

              {successMsg && (
                <div className="alert alert-success" style={{ marginBottom: 16 }}>
                  <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{successMsg}</span>
                </div>
              )}

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 16 }}>
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              <form className="auth-form" onSubmit={handleLogin}>
                <label className="field">
                  <span className="field-label">Username</span>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <User size={16} />
                    </span>
                    <input
                      type="text"
                      className="input with-icon"
                      placeholder="Enter your username"
                      autoComplete="username"
                      value={loginForm.username}
                      onChange={(e) => setLoginForm((f) => ({ ...f, username: e.target.value }))}
                      required
                    />
                  </div>
                </label>

                <label className="field">
                  <span className="field-label">Password</span>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="input with-icon with-trailing"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm((f) => ({ ...f, password: e.target.value }))}
                      required
                    />
                    <button
                      type="button"
                      className="input-trailing-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner sm" />
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <p className="auth-switch-hint">
                New here?{' '}
                <button type="button" className="link-btn" onClick={() => switchMode('register')}>
                  Create an account
                </button>
              </p>
            </>
          ) : (
            <>
              <div className="auth-card-header">
                <h2>Create your account</h2>
                <p>Register to start organizing your personal tasks.</p>
              </div>

              {error && (
                <div className="alert alert-error" style={{ marginBottom: 16 }}>
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                  <span>{error}</span>
                </div>
              )}

              <form className="auth-form" onSubmit={handleRegister}>
                <div className="field-row">
                  <label className="field">
                    <span className="field-label">Full Name</span>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <UserCircle2 size={16} />
                      </span>
                      <input
                        type="text"
                        className="input with-icon"
                        placeholder="Jane Doe"
                        autoComplete="name"
                        value={registerForm.name}
                        onChange={(e) => setRegisterForm((f) => ({ ...f, name: e.target.value }))}
                        required
                      />
                    </div>
                  </label>

                  <label className="field">
                    <span className="field-label">Username</span>
                    <div className="input-wrap">
                      <span className="input-icon">
                        <User size={16} />
                      </span>
                      <input
                        type="text"
                        className="input with-icon"
                        placeholder="janedoe"
                        autoComplete="username"
                        value={registerForm.username}
                        onChange={(e) =>
                          setRegisterForm((f) => ({ ...f, username: e.target.value }))
                        }
                        required
                      />
                    </div>
                  </label>
                </div>

                <label className="field">
                  <span className="field-label">Email Address</span>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Mail size={16} />
                    </span>
                    <input
                      type="email"
                      className="input with-icon"
                      placeholder="you@example.com"
                      autoComplete="email"
                      value={registerForm.email}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                </label>

                <label className="field">
                  <span className="field-label">Mobile Number</span>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Phone size={16} />
                    </span>
                    <input
                      type="tel"
                      className="input with-icon"
                      placeholder="9876543210"
                      autoComplete="tel"
                      value={registerForm.mobile}
                      onChange={(e) => setRegisterForm((f) => ({ ...f, mobile: e.target.value }))}
                      required
                    />
                  </div>
                </label>

                <label className="field">
                  <span className="field-label">Password</span>
                  <div className="input-wrap">
                    <span className="input-icon">
                      <Lock size={16} />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="input with-icon with-trailing"
                      placeholder="Choose a strong password"
                      autoComplete="new-password"
                      value={registerForm.password}
                      onChange={(e) =>
                        setRegisterForm((f) => ({ ...f, password: e.target.value }))
                      }
                      required
                    />
                    <button
                      type="button"
                      className="input-trailing-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner sm" />
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <p className="auth-switch-hint">
                Already have an account?{' '}
                <button type="button" className="link-btn" onClick={() => switchMode('login')}>
                  Sign in
                </button>
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  )
}
