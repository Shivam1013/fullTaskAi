// ============================================================
// src/pages/AIInboxPage.jsx
// AI Inbox — proactive AI notifications and suggested actions
// ============================================================

import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { getAIInsights } from '../utils/aiService'
import toast from 'react-hot-toast'
import styles from './AIInboxPage.module.css'

export default function AIInboxPage() {
  const { state, actions } = useAppContext()
  const [insights, setInsights]   = useState(null)
  const [loading, setLoading]     = useState(false)

  // Static AI notifications (in a real app, fetch from backend)
  const notifications = [
    { id: 1, type: 'risk',        icon: '⚠', title: '2 overdue tasks detected',          body: '"Claude API Integration" and "Project Proposal Slide Deck" are past their due dates. Take action now.',        time: '2 hours ago', cta: 'View Board' },
    { id: 2, type: 'suggestion',  icon: '✦', title: 'Task distribution suggestion',       body: 'Jay Shah currently has 1 active task while others have 3–4. AI recommends assigning "User Auth Module" to Jay.', time: '4 hours ago', cta: 'Auto-assign' },
    { id: 3, type: 'insight',     icon: '◈', title: 'Completion rate trending up',        body: 'Your team completed 3 tasks this week — 50% higher than last week. Keep up the momentum!',                    time: '1 day ago',   cta: 'View Analytics' },
    { id: 4, type: 'reminder',    icon: '◷', title: 'Weekly review reminder',             body: '3 tasks in "Review" status for more than 2 days. Consider scheduling a review session.',                        time: '1 day ago',   cta: 'View Tasks' },
    { id: 5, type: 'suggestion',  icon: '✦', title: 'Break down large task',              body: '"Literature Review" has no subtasks and is 65% done. AI can generate a subtask checklist to track the rest.',   time: '2 days ago',  cta: 'Generate Subtasks' },
  ]

  async function runAnalysis() {
    setLoading(true)
    try {
      const result = await getAIInsights(state.tasks, state.team)
      setInsights(result)
    } catch { toast.error('Analysis failed') }
    finally { setLoading(false) }
  }

  const typeColors = { risk: 'var(--coral)', suggestion: 'var(--accent)', insight: 'var(--teal)', reminder: 'var(--amber)' }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>✦ AI Inbox</h1>
          <p className={styles.subtitle}>Proactive insights and suggested actions from your AI assistant</p>
        </div>
        <button className={styles.analyseBtn} onClick={runAnalysis} disabled={loading}>
          {loading ? '✦ Analysing...' : '✦ Run Full Analysis'}
        </button>
      </div>

      {/* Live analysis result */}
      {insights && (
        <div className={styles.insightCard}>
          <div className={styles.insightTitle}>✦ Live Analysis — {insights.riskLevel.toUpperCase()} RISK</div>
          <p className={styles.insightText}>{insights.weekSummary}</p>
          <div className={styles.insightRecs}>
            {insights.recommendations.map((r, i) => (
              <div key={i} className={styles.rec}>• {r}</div>
            ))}
          </div>
        </div>
      )}

      {/* Notification list */}
      <div className={styles.list}>
        {notifications.map(n => (
          <div key={n.id} className={styles.notif}>
            <div className={styles.notifIcon} style={{ color: typeColors[n.type], background: typeColors[n.type] + '18' }}>
              {n.icon}
            </div>
            <div className={styles.notifContent}>
              <div className={styles.notifTitle}>{n.title}</div>
              <div className={styles.notifBody}>{n.body}</div>
              <div className={styles.notifMeta}>
                <span className={styles.notifTime}>{n.time}</span>
                <button className={styles.notifCta}>{n.cta} →</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
