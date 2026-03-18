// ============================================================
// src/components/layout/Sidebar.jsx
// Left navigation sidebar with all app sections
// Uses NavLink from React Router for active state highlighting
// ============================================================

import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAppContext } from '../../context/AppContext'
import styles from './Sidebar.module.css'

// Navigation items configuration
// icon: emoji (replace with lucide-react icons for production)
// path: React Router route
// badge: optional count badge
const NAV_ITEMS = [
  { icon: '⬛', label: 'Dashboard',  path: '/dashboard' },
  { icon: '▦',  label: 'Board',       path: '/board'      },
  { icon: '✦',  label: 'AI Inbox',    path: '/ai-inbox',  badge: 3 },
  { icon: '◈',  label: 'Analytics',   path: '/analytics'  },
]

const NAV_TEAM = [
  { icon: '◑',  label: 'Team',        path: '/team'       },
  { icon: '◎',  label: 'Chat',        path: '/chat',      badge: 5 },
  { icon: '◻',  label: 'Documents',   path: '/documents'  },
]

// Project list (hardcoded for now — fetch from API later)
const PROJECTS = [
  { name: 'Final Year Project', color: 'var(--accent)', taskCount: 15 },
  { name: 'Research Paper',     color: 'var(--teal)', taskCount: 6  },
  { name: 'UI Design Sprint',   color: 'var(--amber)', taskCount: 4  },
]

export default function Sidebar({ collapsed }) {
  const { state, actions } = useAppContext()
  const navigate = useNavigate()

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>

      {/* ---- Logo ---- */}
      <div className={styles.logo} onClick={() => navigate('/dashboard')}>
        <span className={styles.logoIcon}>✦</span>
        {!collapsed && <span className={styles.logoText}>TaskAI</span>}
      </div>

      {/* ---- Main Navigation ---- */}
      <nav className={styles.nav}>
        <div className={styles.navLabel}>{!collapsed && 'WORKSPACE'}</div>
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {!collapsed && (
              <>
                <span className={styles.navLabel2}>{item.label}</span>
                {item.badge && (
                  <span className={styles.badge}>{item.badge}</span>
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* ---- Team Section ---- */}
        <div className={styles.divider} />
        <div className={styles.navLabel}>{!collapsed && 'TEAM'}</div>
        {NAV_TEAM.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.navIcon}>{item.icon}</span>
            {!collapsed && (
              <>
                <span className={styles.navLabel2}>{item.label}</span>
                {item.badge && (
                  <span className={styles.badge} style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* ---- Projects ---- */}
        {!collapsed && (
          <>
            <div className={styles.divider} />
            <div className={styles.navLabel}>PROJECTS</div>
            {PROJECTS.map(proj => (
              <div key={proj.name} className={styles.projectItem}>
                <span className={styles.projectDot} style={{ background: proj.color }} />
                <span className={styles.projectName}>{proj.name}</span>
                <span className={styles.projectCount}>{proj.taskCount}</span>
              </div>
            ))}
            <button className={styles.addProject}>+ New Project</button>
          </>
        )}
      </nav>

      {/* ---- AI Insight Card (bottom of sidebar) ---- */}
      {!collapsed && (
        <div className={styles.aiCard} onClick={() => actions.setAIPanel(true)}>
          <div className={styles.aiCardTitle}>✦ AI Insight</div>
          <div className={styles.aiCardText}>
            2 overdue tasks detected. Jay has capacity for more work.
          </div>
          <div className={styles.aiCardCta}>Ask AI →</div>
        </div>
      )}

      {/* ---- Current user at the bottom ---- */}
      <div className={styles.userRow}>
        <div
          className={styles.avatar}
          style={{ 
            background: state.currentUser?.avatarColor || state.currentUser?.color || '#3b82f6', 
            color: '#fff' 
          }}
        >
          {state.currentUser?.avatar || 
           state.currentUser?.avatarInitials || 
           state.currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 
           'U'}
        </div>
        {!collapsed && (
          <div className={styles.userInfo}>
            <div className={styles.userName}>{state.currentUser?.name || 'User'}</div>
            <div className={styles.userRole}>{state.currentUser?.role || state.currentUser?.title || 'Member'}</div>
          </div>
        )}
      </div>
    </aside>
  )
}
