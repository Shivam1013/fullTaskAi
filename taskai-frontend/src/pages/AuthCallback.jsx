// ============================================================
// pages/AuthCallback.jsx
// Handles Google OAuth redirect — reads tokens from URL params,
// stores them in AuthContext, then redirects to dashboard.
// ============================================================
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AuthCallback() {
  const navigate = useNavigate()
  const { api }  = useAuth()

  useEffect(() => {
    // Tokens were set in AuthContext.bootstrap() which reads URL params.
    // We just need to fetch the user and redirect.
    async function finish() {
      try {
        await api.get('/auth/me')  // Will use the token set by bootstrap
        navigate('/dashboard', { replace: true })
      } catch {
        navigate('/login?error=oauth_failed', { replace: true })
      }
    }
    finish()
  }, [])

  return (
    <div style={{
      display:         'flex',
      flexDirection:   'column',
      alignItems:      'center',
      justifyContent:  'center',
      height:          '100vh',
      background:      'var(--bg-primary)',
      gap:             '1rem',
      fontFamily:      'DM Sans, sans-serif',
      color:           'rgba(232,232,240,0.6)',
      fontSize:        '0.9rem',
    }}>
      <div style={{
        width: 40, height: 40,
        border: '2px solid var(--accent-dim)',
        borderTop: '2px solid var(--accent)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      Completing sign-in…
    </div>
  )
}
