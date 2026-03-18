// ============================================================
// src/pages/AnalyticsPage.jsx
// Analytics dashboard with recharts charts
// ============================================================

import React from 'react'
import { useAppContext } from '../context/AppContext'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend
} from 'recharts'
import styles from './AnalyticsPage.module.css'

const COLORS = [
  'var(--accent)', 
  'var(--teal)', 
  'var(--amber)', 
  'var(--red)', 
  'var(--green)'
]

export default function AnalyticsPage() {
  const { state } = useAppContext()

  // ---- Build chart data from tasks ----

  // Tasks per status (bar chart)
  const statusData = ['backlog','todo','inprogress','review','done'].map(s => ({
    name: s === 'inprogress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1),
    count: state.tasks.filter(t => t.status === s).length,
  }))

  // Tasks per priority (pie chart)
  const priorityData = ['high','medium','low'].map(p => ({
    name: p.charAt(0).toUpperCase() + p.slice(1),
    value: state.tasks.filter(t => t.priority === p).length,
  }))

  // Tasks per team member (bar chart)
  const memberData = state.team.map(m => ({
    name: m.name.split(' ')[0],
    tasks: state.tasks.filter(t => t.assignees?.includes(m.id)).length,
  }))

  // Progress over time (mock weekly data)
  const progressData = [
    { week: 'Wk 1', completed: 2, added: 5 },
    { week: 'Wk 2', completed: 3, added: 4 },
    { week: 'Wk 3', completed: 4, added: 3 },
    { week: 'Wk 4', completed: 5, added: 3 },
    { week: 'Wk 5', completed: 8, added: 2 },
  ]

  const total = state.tasks.length
  const done  = state.tasks.filter(t => t.status === 'done').length

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Analytics</h1>
        <p className={styles.subtitle}>Project performance overview</p>
      </div>

      {/* Summary stats */}
      <div className={styles.statsRow}>
        <div className={styles.stat}><div className={styles.statVal}>{total}</div><div className={styles.statLbl}>Total Tasks</div></div>
        <div className={styles.stat}><div className={styles.statVal} style={{color:'var(--green)'}}>{done}</div><div className={styles.statLbl}>Completed</div></div>
        <div className={styles.stat}><div className={styles.statVal} style={{color:'var(--accent)'}}>{total > 0 ? Math.round(done/total*100) : 0}%</div><div className={styles.statLbl}>Completion Rate</div></div>
        <div className={styles.stat}><div className={styles.statVal} style={{color:'var(--amber)'}}>{state.team.length}</div><div className={styles.statLbl}>Team Size</div></div>
      </div>

      {/* Charts grid */}
      <div className={styles.chartsGrid}>

        {/* Tasks by status */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Tasks by Status</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={statusData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="count" fill="var(--accent)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority distribution */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Priority Distribution</div>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={priorityData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({name, percent}) => `${name} ${Math.round(percent*100)}%`} labelLine={false} fontSize={11}>
                {priorityData.map((_, i) => <Cell key={i} fill={['var(--red)','var(--amber)','var(--teal)'][i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Team workload */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Team Workload</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={memberData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="tasks" fill="var(--teal)" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Progress over time */}
        <div className={styles.chartCard}>
          <div className={styles.chartTitle}>Weekly Progress</div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={progressData} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="week" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
              <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-strong)', borderRadius: 8, fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line type="monotone" dataKey="completed" stroke="var(--green)" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="added" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
