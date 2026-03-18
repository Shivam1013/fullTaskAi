// ============================================================
// src/components/layout/Topbar.jsx
// Top navigation bar — search, notifications, AI toggle, user menu
// ============================================================

import React, { useState, useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import { useAuth } from '../../context/AuthContext'
import { toggleTheme, getTheme } from '../../utils/theme'
import styles from './Topbar.module.css'

// Map route paths to human-readable page titles
const PAGE_TITLES = {
  '/dashboard':  'Dashboard',
  '/board':      'Project Board',
  '/ai-inbox':   'AI Inbox',
  '/analytics':  'Analytics',
  '/team':       'Team',
  '/chat':       'Team Chat',
  '/documents':  'Documents',
}

export default function Topbar({ onMenuClick }) {
  const { state, actions } = useAppContext()
  const { logout } = useAuth()
  const [theme, setTheme] = useState(getTheme)

  const handleToggle = () => {
    const next = toggleTheme()
    setTheme(next)
  }

  // ... (rest of search/profile state)
  const location = useLocation()
  const [search, setSearch] = useState('')
  
  // Profile panel state
  const [profileOpen, setProfileOpen] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', role: '', skills: '', bio: '' })
  const profileRef = useRef(null)

  // Get title for current page
  const pageTitle = PAGE_TITLES[location.pathname] || 'TaskAI'

  // Initialize form data when user changes or edit mode enters
  useEffect(() => {
    if (state.currentUser) {
      setFormData({
        name:   state.currentUser.name || '',
        email:  state.currentUser.email || '',
        role:   state.currentUser.role || '',
        skills: state.currentUser.skills || '',
        bio:    state.currentUser.bio || '',
      })
    }
  }, [state.currentUser, editMode])

  // Click outside handler
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false)
        setEditMode(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:5000/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          name: formData.name, 
          role: formData.role,
          skills: formData.skills,
          bio: formData.bio
        })
      })
      const data = await response.json()
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user))
        actions.setUser(data.user)
        setEditMode(false)
      }
    } catch (err) {
      console.error('Failed to update profile:', err)
    }
  }

  return (
    <header className={styles.topbar}>

      {/* Hamburger menu (for mobile sidebar toggle) */}
      <button className={styles.menuBtn} onClick={onMenuClick} title="Toggle sidebar">
        ☰
      </button>

      {/* Page title */}
      <div className={styles.pageTitle}>{pageTitle}</div>

      {/* Search bar */}
      <div className={styles.searchBar}>
        <span className={styles.searchIcon}>⌕</span>
        <input
          type="text"
          placeholder="Search tasks, team, documents..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.searchInput}
        />
        {/* Keyboard shortcut hint */}
        <span className={styles.searchHint}>⌘K</span>
      </div>

      {/* Right side actions */}
      <div className={styles.actions} style={{ position: 'relative' }}>

        {/* Theme Toggle */}
        <button
          onClick={handleToggle}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          style={{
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
            transition:   'all 0.2s',
          }}
        >
          {theme === 'dark' ? '☀ Light' : '🌙 Dark'}
        </button>

        {/* AI Assistant button — opens the AI panel */}
        <button
          className={`${styles.aiBtn} ${state.aiPanelOpen ? styles.aiBtnActive : ''}`}
          onClick={actions.toggleAIPanel}
          title="Open AI Assistant"
        >
          <span>✦</span>
          <span>Ask AI</span>
        </button>

        {/* Notifications bell */}
        <button className={styles.iconBtn} title="Notifications">
          <span>◎</span>
          {/* Red dot for unread notifications */}
          <span className={styles.notifDot} />
        </button>

        {/* Current user avatar */}
        <div
          className={styles.avatar}
          style={{
            background: state.currentUser?.avatarColor || state.currentUser?.color || '#3b82f6',
            color: '#fff',
            border: `1px solid rgba(255,255,255,0.1)`,
          }}
          title={state.currentUser?.name || 'User'}
          onClick={() => setProfileOpen(!profileOpen)}
        >
          {state.currentUser?.avatar || 
           state.currentUser?.avatarInitials || 
           state.currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 
           'U'}
        </div>

        {/* Profile Dropdown Panel */}
        {profileOpen && (
          <div 
            ref={profileRef}
            style={{
              position: 'absolute',
              top: '60px',
              right: '0',
              width: '320px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-strong)',
              borderRadius: '12px',
              padding: '1.5rem',
              zIndex: 1000,
              boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              color: 'var(--text-primary)'
            }}
          >
            {/* Header info */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{
                width: '64px', height: '64px', borderRadius: '50%',
                background: state.currentUser?.avatarColor || state.currentUser?.color || '#3b82f6',
                color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '24px', fontWeight: '800', border: `2px solid rgba(255,255,255,0.1)`
              }}>
                {state.currentUser?.avatar || 
                 state.currentUser?.avatarInitials || 
                 state.currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 
                 'U'}
              </div>
              <h3 style={{ margin: '0.5rem 0 0', fontSize: '1.1rem' }}>{state.currentUser.name}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: 'rgba(255,255,255,0.5)' }}>{state.currentUser.email}</p>
              <span style={{ 
                padding: '0.2rem 0.6rem', background: 'var(--accent-dim)', 
                color: 'var(--accent)', borderRadius: '100px', fontSize: '11px', fontWeight: '600'
              }}>
                {state.currentUser.role}
              </span>
            </div>

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)' }} />

            {/* Profile Fields */}
            {!editMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '2px' }}>Role</label>
                  <div style={{ fontSize: '0.9rem' }}>{state.currentUser.role}</div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '2px' }}>Skills</label>
                  <div style={{ fontSize: '0.9rem' }}>{state.currentUser.skills || 'No skills listed'}</div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', marginBottom: '2px' }}>Bio</label>
                  <div style={{ fontSize: '0.9rem', lineHeight: '1.4' }}>{state.currentUser.bio || 'Productivity enthusiast...'}</div>
                </div>
                <button 
                  onClick={() => setEditMode(true)}
                  style={{
                    marginTop: '0.5rem', padding: '0.6rem', borderRadius: '8px', 
                    background: 'var(--border)', border: '1px solid var(--border-strong)',
                    color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem'
                  }}
                >
                  Edit Profile
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Full Name</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '0.5rem', color: '#fff', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Role</label>
                  <input 
                    type="text" 
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '0.5rem', color: '#fff', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Skills (comma separated)</label>
                  <input 
                    type="text" 
                    value={formData.skills}
                    onChange={e => setFormData({...formData, skills: e.target.value})}
                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '0.5rem', color: '#fff', fontSize: '0.85rem' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '11px', color: 'rgba(255,255,255,0.4)', marginBottom: '4px' }}>Bio</label>
                  <textarea 
                    value={formData.bio}
                    onChange={e => setFormData({...formData, bio: e.target.value})}
                    rows="3"
                    style={{ width: '100%', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-strong)', borderRadius: '6px', padding: '0.5rem', color: '#fff', fontSize: '0.85rem', resize: 'none' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button 
                    onClick={handleSave}
                    style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: 'var(--accent)', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600' }}
                  >
                    Save Changes
                  </button>
                  <button 
                    onClick={() => setEditMode(false)}
                    style={{ flex: 1, padding: '0.6rem', borderRadius: '8px', background: 'var(--border)', border: '1px solid var(--border-strong)', cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', margin: '0.5rem 0' }} />

            <button 
              onClick={logout}
              style={{
                width: '100%', padding: '0.6rem', borderRadius: '8px', 
                background: 'transparent', border: '1px solid var(--red-dim)',
                color: 'var(--red)', cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'
              }}
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
