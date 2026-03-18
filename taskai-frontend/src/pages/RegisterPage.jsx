// ============================================================
// pages/RegisterPage.jsx
// ============================================================
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { toggleTheme, getTheme } from '../utils/theme'
import './AuthPages.css'

function getPasswordStrength(pw) {
  if (!pw) return { score: 0, label: '', color: '' }
  let score = 0
  if (pw.length >= 8)              score++
  if (/[A-Z]/.test(pw))           score++
  if (/[0-9]/.test(pw))           score++
  if (/[^A-Za-z0-9]/.test(pw))    score++
  const levels = [
    { label: '',         color: '' },
    { label: 'Weak',     color: 'weak' },
    { label: 'Fair',     color: 'medium' },
    { label: 'Good',     color: 'medium' },
    { label: 'Strong',   color: 'strong' },
  ]
  return { score, ...levels[score] }
}

export default function RegisterPage() {
  const { register, loginWithGoogle } = useAuth()
  const navigate = useNavigate()

  const [theme, setTheme] = useState(getTheme)

  const handleToggle = () => {
    const next = toggleTheme()
    setTheme(next)
  }

  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors,  setErrors]  = useState({})
  const [apiErr,  setApiErr]  = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw,  setShowPw]  = useState(false)

  const strength = getPasswordStrength(form.password)

  function validate() {
    const e = {}
    if (!form.name.trim())  e.name = 'Name is required'
    else if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!form.email)        e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password)     e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    return e
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    setErrors({})
    setApiErr('')
    setLoading(true)
    try {
      await register({ name: form.name.trim(), email: form.email, password: form.password })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setApiErr(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-root">
      {/* ---- LEFT PANEL ---- */}
      <div className="auth-left">
        <Link to="/" className="auth-left-logo">
          <span className="auth-left-dot" />
          TaskAI
        </Link>

        <h2 className="auth-left-headline">
          Start shipping<br />with <em>AI-powered</em><br />clarity
        </h2>
        <p className="auth-left-sub">
          Create your free workspace in seconds. No credit card needed. Your team can be up and running in under 5 minutes.
        </p>

        <div className="auth-bullets">
          {[
            { icon: '🎯', bg: 'var(--accent-dim)', text: 'AI breaks goals into actionable tasks' },
            { icon: '👥', bg: 'var(--teal-dim)',  text: 'Invite unlimited team members' },
            { icon: '📈', bg: 'var(--green-dim)',  text: 'Live analytics and progress tracking' },
            { icon: '🛡️', bg: 'var(--amber-dim)', text: 'Secure JWT auth with Google OAuth' },
          ].map(b => (
            <div key={b.text} className="auth-bullet">
              <div className="auth-bullet-icon" style={{ background: b.bg }}>{b.icon}</div>
              <span>{b.text}</span>
            </div>
          ))}
        </div>

        <div className="auth-testimonial">
          <div className="auth-testimonial-text">
            "We went from scattered Notion docs and spreadsheets to a single intelligent workspace. The AI task generator alone saved us hours every sprint."
          </div>
          <div className="auth-testimonial-author">
            <div className="auth-testimonial-avatar" style={{ background: 'var(--teal-dim)', color: 'var(--teal)', border: '1px solid var(--border)' }}>MR</div>
            <div>
              <div className="auth-testimonial-name">Meera Rathi</div>
              <div className="auth-testimonial-role">Frontend Dev, TaskAI Team</div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- RIGHT PANEL ---- */}
      <div className="auth-right">
        <Link to="/" className="auth-mobile-logo">
          <span className="auth-mobile-logo-dot" />
          TaskAI
        </Link>

        <Link to="/" className="auth-back">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9 2L4 7l5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Back to home
        </Link>

        <button
          onClick={handleToggle}
          style={{
            position:     'fixed',
            top:          '1.25rem',
            right:        '1.5rem',
            background:   'var(--bg-elevated)',
            border:       '1px solid var(--border)',
            borderRadius: '8px',
            padding:      '5px 12px',
            cursor:       'pointer',
            fontSize:     '13px',
            color:        'var(--text-secondary)',
            display:      'flex',
            alignItems:   'center',
            gap:          '6px',
            zIndex:       100,
          }}
        >
          {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
        </button>

        <h1 className="auth-form-heading">Create account</h1>
        <p className="auth-form-sub">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>

        {/* Google */}
        <button className="btn-google" onClick={loginWithGoogle} type="button">
          <svg width="18" height="18" viewBox="0 0 18 18">
            <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"/>
            <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.909-2.259c-.805.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
            <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
            <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
          </svg>
          Sign up with Google
        </button>

        <div className="auth-divider">or</div>

        {apiErr && (
          <div className="auth-error-banner">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            {apiErr}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* Name */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="name">Full name</label>
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="Aryan Kumar"
              className={`auth-input${errors.name ? ' error' : ''}`}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
            {errors.name && <div className="auth-field-error">⚠ {errors.name}</div>}
          </div>

          {/* Email */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className={`auth-input${errors.email ? ' error' : ''}`}
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            />
            {errors.email && <div className="auth-field-error">⚠ {errors.email}</div>}
          </div>

          {/* Password */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="password">Password</label>
            <div className="auth-input-wrap">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                className={`auth-input${errors.password ? ' error' : ''}`}
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                style={{ paddingRight: '2.5rem' }}
              />
              <button type="button" className="auth-pw-toggle" onClick={() => setShowPw(v => !v)} tabIndex={-1}>
                {showPw
                  ? <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M1 1l16 16M7.5 7.6A2 2 0 0110.4 10.5M6.3 3.7C7.1 3.3 8 3 9 3c4 0 7 4.5 7 6s-.6 1.9-1.5 2.9M3 6.3C2 7.4 2 8 2 9c0 1.5 3 6 7 6 1 0 2-.3 2.8-.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/></svg>
                  : <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 4C5 4 2 9 2 9s3 5 7 5 7-5 7-5-3-5-7-5z" stroke="currentColor" strokeWidth="1.4"/><circle cx="9" cy="9" r="2" stroke="currentColor" strokeWidth="1.4"/></svg>
                }
              </button>
            </div>
            {/* Strength meter */}
            {form.password && (
              <div className="auth-pw-strength">
                <div className="auth-pw-bars">
                  {[1,2,3,4].map(i => (
                    <div key={i} className={`auth-pw-bar${strength.score >= i ? ` filled-${strength.color}` : ''}`} />
                  ))}
                </div>
                {strength.label && <div className="auth-pw-label">Password strength: <strong>{strength.label}</strong></div>}
              </div>
            )}
            {errors.password && <div className="auth-field-error">⚠ {errors.password}</div>}
          </div>

          {/* Confirm Password */}
          <div className="auth-field">
            <label className="auth-label" htmlFor="confirm">Confirm password</label>
            <input
              id="confirm"
              type={showPw ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Repeat your password"
              className={`auth-input${errors.confirm ? ' error' : ''}`}
              value={form.confirm}
              onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
            />
            {errors.confirm && <div className="auth-field-error">⚠ {errors.confirm}</div>}
          </div>

          <button type="submit" className="auth-submit" disabled={loading} style={{ marginTop: '0.75rem' }}>
            {loading
              ? <><div className="spinner" /> Creating account…</>
              : <>Create account <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg></>
            }
          </button>
        </form>

        <p className="auth-terms">
          By creating an account you agree to our{' '}
          <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
        </p>
      </div>
    </div>
  )
}
