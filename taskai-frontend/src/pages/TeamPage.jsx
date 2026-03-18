// ============================================================
// src/pages/TeamPage.jsx
// Team management page.
// Features:
//   - View all team members with roles, status, workload
//   - Add new member modal
//   - AI Task Distributor — auto-assigns unassigned tasks
//   - Per-member task list
// ============================================================

import React, { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { distributeTasksAI } from '../utils/aiService'
import toast from 'react-hot-toast'
import styles from './TeamPage.module.css'

// Member status colours
const STATUS_COLOR = {
  online:  'var(--green)',
  away:    'var(--amber)',
  offline: 'var(--text-muted)',
}

export default function TeamPage() {
  const { state, actions } = useAppContext()
  const [distributing, setDistributing] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newMember, setNewMember] = useState({ name: '', role: '', email: '' })

  // ---- AI Task Distributor ----
  // Finds unassigned tasks and assigns them to best-fit team member
  async function handleDistribute() {
    setDistributing(true)
    try {
      const assignments = await distributeTasksAI(state.tasks, state.team)
      assignments.forEach(a => {
        actions.updateTask(a.taskId, { assignees: [a.assigneeId] })
      })
      toast.success(`✦ AI assigned ${assignments.length} tasks to team members`)
    } catch {
      toast.error('AI distribution failed')
    } finally {
      setDistributing(false)
    }
  }

  // ---- Add new team member ----
  function handleAddMember() {
    if (!newMember.name.trim() || !newMember.role.trim()) return
    // Generate initials from name
    const initials = newMember.name.trim().split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    // Random colour from palette
    const colors = [
      'var(--accent)', 
      'var(--teal)', 
      'var(--red)', 
      'var(--amber)', 
      'var(--green)', 
      '#ff9f43' // Keeping this one as it's not in the primary theme but could be added later
    ]
    const color = colors[state.team.length % colors.length]

    actions.addMember({
      name:   newMember.name.trim(),
      role:   newMember.role.trim(),
      email:  newMember.email.trim(),
      avatar: initials,
      color,
      status: 'online',
    })
    setNewMember({ name: '', role: '', email: '' })
    setShowAddModal(false)
    toast.success('Team member added!')
  }

  // Get tasks assigned to a member
  function getMemberTasks(memberId) {
    return state.tasks.filter(t => t.assignees?.includes(memberId))
  }

  return (
    <div className={styles.page}>

      {/* ---- Header ---- */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Team</h1>
          <p className={styles.subtitle}>{state.team.length} members · Manage workload and assignments</p>
        </div>
        <div className={styles.headerActions}>
          {/* AI Distributor button */}
          <button
            className={styles.aiBtn}
            onClick={handleDistribute}
            disabled={distributing}
          >
            {distributing ? '✦ Distributing...' : '✦ AI Distribute Tasks'}
          </button>
          <button className={styles.addBtn} onClick={() => setShowAddModal(true)}>
            + Add Member
          </button>
        </div>
      </div>

      {/* ---- Team grid ---- */}
      <div className={styles.grid}>
        {state.team.map(member => {
          const memberTasks = getMemberTasks(member.id)
          const activeTasks = memberTasks.filter(t => t.status !== 'done')
          const doneTasks   = memberTasks.filter(t => t.status === 'done')
          // Workload: active tasks / 5 max = percentage
          const workloadPct = Math.min(100, Math.round((activeTasks.length / 5) * 100))

          return (
            <div key={member.id} className={styles.memberCard}>

              {/* Member header */}
              <div className={styles.memberTop}>
                <div className={styles.memberAvatarWrap}>
                  <div
                    className={styles.memberAvatar}
                    style={{ background: `color-mix(in srgb, ${member.color}, transparent 85%)`, color: member.color }}
                  >
                    {member.avatar}
                  </div>
                  {/* Online/away/offline indicator */}
                  <span
                    className={styles.statusDot}
                    style={{ background: STATUS_COLOR[member.status] }}
                    title={member.status}
                  />
                </div>
                <div className={styles.memberInfo}>
                  <div className={styles.memberName}>{member.name}</div>
                  <div className={styles.memberRole}>{member.role}</div>
                  <div className={styles.memberEmail}>{member.email}</div>
                </div>
              </div>

              {/* Stats row */}
              <div className={styles.memberStats}>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{activeTasks.length}</span>
                  <span className={styles.statLbl}>Active</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{doneTasks.length}</span>
                  <span className={styles.statLbl}>Done</span>
                </div>
                <div className={styles.stat}>
                  <span className={styles.statVal}>{memberTasks.length}</span>
                  <span className={styles.statLbl}>Total</span>
                </div>
              </div>

              {/* Workload bar */}
              <div className={styles.workloadSection}>
                <div className={styles.workloadHeader}>
                  <span className={styles.workloadLabel}>Workload</span>
                  <span className={styles.workloadPct}
                    style={{ color: workloadPct > 80 ? 'var(--coral)' : workloadPct > 50 ? 'var(--amber)' : 'var(--green)' }}
                  >
                    {workloadPct}%
                  </span>
                </div>
                <div className={styles.workloadTrack}>
                  <div
                    className={styles.workloadFill}
                    style={{
                      width: workloadPct + '%',
                      background: workloadPct > 80 ? 'var(--coral)'
                                : workloadPct > 50 ? 'var(--amber)'
                                : 'var(--green)',
                    }}
                  />
                </div>
              </div>

              {/* Active task list */}
              {activeTasks.length > 0 && (
                <div className={styles.taskList}>
                  {activeTasks.slice(0, 3).map(t => (
                    <div key={t.id} className={styles.taskItem}>
                      <span
                        className={styles.taskPrioDot}
                        style={{
                          background: t.priority === 'high' ? 'var(--coral)'
                                    : t.priority === 'medium' ? 'var(--amber)'
                                    : 'var(--teal)',
                        }}
                      />
                      <span className={styles.taskItemTitle}>{t.title}</span>
                      <span className={styles.taskStatus}>{t.status}</span>
                    </div>
                  ))}
                  {activeTasks.length > 3 && (
                    <span className={styles.moreLabel}>+{activeTasks.length - 3} more</span>
                  )}
                </div>
              )}

              {activeTasks.length === 0 && (
                <div className={styles.emptyTasks}>No active tasks — available for work</div>
              )}
            </div>
          )
        })}
      </div>

      {/* ---- Add Member Modal ---- */}
      {showAddModal && (
        <div className={styles.backdrop} onClick={e => e.target === e.currentTarget && setShowAddModal(false)}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <span>Add Team Member</span>
              <button className={styles.closeBtn} onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>FULL NAME *</label>
                <input
                  className={styles.fieldInput}
                  placeholder="e.g. Priya Patel"
                  value={newMember.name}
                  onChange={e => setNewMember(p => ({ ...p, name: e.target.value }))}
                  autoFocus
                />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>ROLE *</label>
                <input
                  className={styles.fieldInput}
                  placeholder="e.g. Frontend Developer"
                  value={newMember.role}
                  onChange={e => setNewMember(p => ({ ...p, role: e.target.value }))}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>EMAIL</label>
                <input
                  className={styles.fieldInput}
                  type="email"
                  placeholder="e.g. priya@example.com"
                  value={newMember.email}
                  onChange={e => setNewMember(p => ({ ...p, email: e.target.value }))}
                />
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.cancelBtn} onClick={() => setShowAddModal(false)}>Cancel</button>
              <button
                className={styles.createBtn}
                onClick={handleAddMember}
                disabled={!newMember.name.trim() || !newMember.role.trim()}
              >
                Add Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
