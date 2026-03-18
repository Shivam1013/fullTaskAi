// ============================================================
// src/pages/DashboardPage.jsx
// Overview dashboard with stats, recent tasks, AI insights
// ============================================================

import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { state, actions } = useAppContext()
  const navigate = useNavigate()

  // Compute stats from tasks
  const total      = state.tasks.length
  const inProgress = state.tasks.filter(t => t.status === 'inprogress').length
  const done       = state.tasks.filter(t => t.status === 'done').length
  const today      = new Date(); today.setHours(0,0,0,0)
  const overdue    = state.tasks.filter(t => !t.done && t.dueDate && new Date(t.dueDate) < today).length
  const completion = total > 0 ? Math.round((done / total) * 100) : 0

  // Recent 5 tasks
  const recent = [...state.tasks].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  return (
    <div className={styles.page}>

      {/* Welcome row */}
      <div className={styles.welcome}>
        <div>
          <h1 className={styles.welcomeTitle}>
            Good morning, {state.currentUser?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className={styles.welcomeSub}>Here's what's happening with your project today.</p>
        </div>
        <button className={styles.aiInsightBtn} onClick={() => actions.setAIPanel(true)}>
          ✦ Get AI Insights
        </button>
      </div>

      {/* Stats cards */}
      <div className={styles.statsRow}>
        {[
          { label: 'Total Tasks',   value: total,      accent: 'var(--accent)', change: '+3 this week' },
          { label: 'In Progress',   value: inProgress, accent: 'var(--amber)', change: '2 due soon'   },
          { label: 'Completed',     value: done,       accent: 'var(--green)', change: completion + '% rate' },
          { label: 'Overdue',       value: overdue,    accent: 'var(--coral)', change: overdue > 0 ? 'needs attention' : 'on track' },
        ].map(s => (
          <div key={s.label} className={styles.statCard} style={{ '--accent-color': s.accent }}>
            <div className={styles.statBar} style={{ background: s.accent }} />
            <div className={styles.statLabel}>{s.label}</div>
            <div className={styles.statValue} style={{ color: s.accent }}>{s.value}</div>
            <div className={styles.statChange}>{s.change}</div>
          </div>
        ))}
      </div>

      {/* Main grid: recent tasks + team activity */}
      <div className={styles.grid}>

        {/* Recent tasks */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Recent Tasks</span>
            <button className={styles.cardLink} onClick={() => navigate('/board')}>View Board →</button>
          </div>
          <div className={styles.taskList}>
            {recent.map(t => (
              <div key={t.id} className={styles.taskRow}>
                <span
                  className={styles.taskPrioDot}
                  style={{ background: t.priority === 'high' ? 'var(--coral)' : t.priority === 'medium' ? 'var(--amber)' : 'var(--teal)' }}
                />
                <span className={styles.taskName}>{t.title}</span>
                <span className={`${styles.taskStatus} ${styles['status_' + t.status]}`}>{t.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Team summary */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <span className={styles.cardTitle}>Team</span>
            <button className={styles.cardLink} onClick={() => navigate('/team')}>Manage →</button>
          </div>
          <div className={styles.teamList}>
            {state.team.map(m => {
              const tasks = state.tasks.filter(t => t.assignees?.includes(m.id) && t.status !== 'done').length
              return (
                <div key={m.id} className={styles.teamRow}>
                  <div className={styles.teamAvatar} style={{ background: `color-mix(in srgb, ${m.color}, transparent 85%)`, color: m.color }}>{m.avatar}</div>
                  <div className={styles.teamInfo}>
                    <span className={styles.teamName}>{m.name}</span>
                    <span className={styles.teamRole}>{m.role}</span>
                  </div>
                  <span className={styles.teamTasks}>{tasks} tasks</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Quick actions */}
        <div className={styles.card}>
          <div className={styles.cardHeader}><span className={styles.cardTitle}>Quick Actions</span></div>
          <div className={styles.quickActions}>
            {[
              { label: '+ New Task',          icon: '▦', action: () => navigate('/board') },
              { label: '✦ AI Create Task',    icon: '✦', action: () => navigate('/board') },
              { label: 'Upload Document',     icon: '☁', action: () => navigate('/documents') },
              { label: 'Distribute Tasks',    icon: '◑', action: () => navigate('/team') },
              { label: 'Team Chat',           icon: '◎', action: () => navigate('/chat') },
              { label: 'View Analytics',      icon: '◈', action: () => navigate('/analytics') },
            ].map(qa => (
              <button key={qa.label} className={styles.quickBtn} onClick={qa.action}>
                <span>{qa.icon}</span>
                <span>{qa.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
