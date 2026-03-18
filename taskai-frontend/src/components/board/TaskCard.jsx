// ============================================================
// src/components/board/TaskCard.jsx
// Individual task card displayed inside each Kanban column.
// Draggable. Shows: title, priority badge, tags, progress bar,
// assignee avatars, due date, AI flag.
// ============================================================

import React from 'react'
import styles from './TaskCard.module.css'

// Helper: is the task overdue?
function isOverdue(dueDate, status) {
  if (!dueDate || status === 'done') return false
  return new Date(dueDate) < new Date()
}

// Helper: format date as "Dec 15"
function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export default function TaskCard({ task, team, onDragStart, onClick, isSelected }) {
  const overdue = isOverdue(task.dueDate, task.status)

  // Get assignee objects from IDs
  const assignees = (task.assignees || [])
    .map(id => team.find(m => m.id === id))
    .filter(Boolean)

  // Subtask progress
  const totalSubs = task.subtasks?.length || 0
  const doneSubs  = task.subtasks?.filter(s => s.done).length || 0

  return (
    <div
      className={`${styles.card} ${isSelected ? styles.selected : ''} ${overdue ? styles.overdue : ''}`}
      draggable           // enables HTML5 drag-and-drop
      onDragStart={onDragStart}
      onClick={onClick}
    >
      {/* ---- Top row: title + priority badge ---- */}
      <div className={styles.top}>
        <span className={styles.title}>{task.title}</span>
        <span className={`${styles.prio} ${styles['prio_' + task.priority]}`}>
          {task.priority}
        </span>
      </div>

      {/* ---- Tags ---- */}
      {task.tags?.length > 0 && (
        <div className={styles.tags}>
          {task.tags.slice(0, 3).map(tag => (
            <span key={tag} className={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      {/* ---- Progress bar (only if task has subtasks or partial progress) ---- */}
      {task.progress > 0 && task.progress < 100 && (
        <div className={styles.progressWrap}>
          <div
            className={styles.progressBar}
            style={{
              width: task.progress + '%',
              background: task.priority === 'high' ? 'var(--coral)'
                        : task.priority === 'medium' ? 'var(--amber)'
                        : 'var(--teal)',
            }}
          />
        </div>
      )}

      {/* ---- Subtask count ---- */}
      {totalSubs > 0 && (
        <div className={styles.subtaskRow}>
          <span className={styles.subtaskIcon}>☑</span>
          <span className={styles.subtaskText}>{doneSubs}/{totalSubs} subtasks</span>
        </div>
      )}

      {/* ---- Footer: date + AI flag + assignees ---- */}
      <div className={styles.footer}>
        {/* AI generated flag */}
        {task.aiGenerated && (
          <span className={styles.aiFlag}>✦ AI</span>
        )}

        {/* Due date */}
        {task.dueDate && (
          <span className={`${styles.date} ${overdue ? styles.dateOverdue : ''}`}>
            {overdue ? '⚠ ' : ''}{formatDate(task.dueDate)}
          </span>
        )}

        {/* Assignee avatars (stacked) */}
        <div className={styles.assignees}>
          {assignees.slice(0, 3).map((m, i) => (
            <div
              key={m.id}
              className={styles.avatar}
              style={{
                background: `color-mix(in srgb, ${m.color}, transparent 85%)`,
                color: m.color,
                border: `1.5px solid ${m.color}55`,
                marginLeft: i > 0 ? '-6px' : 0,
                zIndex: 3 - i,
              }}
              title={m.name}
            >
              {m.avatar}
            </div>
          ))}
        </div>
      </div>

      {/* Done overlay */}
      {task.status === 'done' && <div className={styles.doneBar} />}
    </div>
  )
}
