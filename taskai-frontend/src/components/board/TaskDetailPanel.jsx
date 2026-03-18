// ============================================================
// src/components/board/TaskDetailPanel.jsx
// Slide-in panel showing full task details when a card is clicked.
// Features: edit title/desc, subtasks with AI generation,
// assignees, priority, due date, progress, comments
// ============================================================

import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import { generateSubtasks } from '../../utils/aiService'
import toast from 'react-hot-toast'
import styles from './TaskDetailPanel.module.css'

export default function TaskDetailPanel({ task, team, onClose, onUpdate }) {
  const { actions } = useAppContext()

  // Local editable fields (so edits don't save until user types)
  const [title, setTitle]   = useState(task.title)
  const [desc, setDesc]     = useState(task.desc || '')
  const [newSub, setNewSub] = useState('')    // new subtask input
  const [comment, setComment] = useState('') // new comment input
  const [aiSubLoading, setAiSubLoading] = useState(false)

  // Save title/desc on blur
  function saveField(field, value) {
    onUpdate({ [field]: value })
  }

  // ---- Subtask management ----
  function addSubtask() {
    if (!newSub.trim()) return
    actions.addSubtask(task.id, newSub.trim())
    setNewSub('')
  }

  function toggleSub(subId) {
    actions.toggleSubtask(task.id, subId)
  }

  // ---- AI: generate subtasks ----
  async function aiGenerateSubtasks() {
    setAiSubLoading(true)
    try {
      const suggestions = await generateSubtasks(task.title, task.desc || '')
      suggestions.forEach(s => actions.addSubtask(task.id, s))
      toast.success(`✦ AI added ${suggestions.length} subtasks`)
    } catch {
      toast.error('Could not generate subtasks')
    } finally {
      setAiSubLoading(false)
    }
  }

  // ---- Comments ----
  function addComment() {
    if (!comment.trim()) return
    const updated = [...(task.comments || []), {
      id: Date.now(),
      userId: 1,
      text: comment.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }]
    onUpdate({ comments: updated })
    setComment('')
  }

  // Subtask completion %
  const totalSubs = task.subtasks?.length || 0
  const doneSubs  = task.subtasks?.filter(s => s.done).length || 0
  const subPct    = totalSubs > 0 ? Math.round((doneSubs / totalSubs) * 100) : task.progress

  return (
    <div className={styles.panel}>

      {/* ---- Header ---- */}
      <div className={styles.header}>
        <div className={styles.headerBreadcrumb}>Board › Task Detail</div>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>
      </div>

      {/* ---- Scrollable content ---- */}
      <div className={styles.body}>

        {/* Task title (editable) */}
        <textarea
          className={styles.titleInput}
          value={title}
          onChange={e => setTitle(e.target.value)}
          onBlur={() => saveField('title', title)}
          rows={2}
        />

        {/* AI generated flag */}
        {task.aiGenerated && (
          <div className={styles.aiFlag}>✦ Created by AI</div>
        )}

        {/* ---- Meta row: priority + status + due ---- */}
        <div className={styles.metaRow}>
          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Priority</span>
            <select
              className={styles.metaSelect}
              value={task.priority}
              onChange={e => onUpdate({ priority: e.target.value })}
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Status</span>
            <select
              className={styles.metaSelect}
              value={task.status}
              onChange={e => onUpdate({ status: e.target.value })}
            >
              <option value="backlog">Backlog</option>
              <option value="todo">To Do</option>
              <option value="inprogress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
            </select>
          </div>

          <div className={styles.metaItem}>
            <span className={styles.metaLabel}>Due Date</span>
            <input
              type="date"
              className={styles.metaInput}
              value={task.dueDate || ''}
              onChange={e => onUpdate({ dueDate: e.target.value })}
            />
          </div>
        </div>

        {/* ---- Assignees ---- */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Assignees</div>
          <div className={styles.assigneeRow}>
            {team.map(member => {
              const assigned = task.assignees?.includes(member.id)
              return (
                <div
                  key={member.id}
                  className={`${styles.assigneeChip} ${assigned ? styles.assigneeActive : ''}`}
                  style={assigned ? { borderColor: member.color, background: `color-mix(in srgb, ${member.color}, transparent 85%)` } : {}}
                  onClick={() => {
                    const current = task.assignees || []
                    const updated = assigned
                      ? current.filter(id => id !== member.id)
                      : [...current, member.id]
                    onUpdate({ assignees: updated })
                  }}
                  title={member.name}
                >
                  <span
                    className={styles.assigneeAvatar}
                    style={{ background: `color-mix(in srgb, ${member.color}, transparent 85%)`, color: member.color }}
                  >
                    {member.avatar}
                  </span>
                  <span className={styles.assigneeName}>{member.name.split(' ')[0]}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* ---- Description ---- */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Description</div>
          <textarea
            className={styles.descInput}
            placeholder="Add a description..."
            value={desc}
            onChange={e => setDesc(e.target.value)}
            onBlur={() => saveField('desc', desc)}
            rows={3}
          />
        </div>

        {/* ---- Progress ---- */}
        <div className={styles.section}>
          <div className={styles.sectionTitleRow}>
            <span className={styles.sectionTitle}>Progress</span>
            <span className={styles.progressPct}>{subPct}%</span>
          </div>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: subPct + '%' }}
            />
          </div>
        </div>

        {/* ---- Subtasks ---- */}
        <div className={styles.section}>
          <div className={styles.sectionTitleRow}>
            <span className={styles.sectionTitle}>Subtasks ({doneSubs}/{totalSubs})</span>
            <button
              className={styles.aiSubBtn}
              onClick={aiGenerateSubtasks}
              disabled={aiSubLoading}
            >
              {aiSubLoading ? '...' : '✦ AI Generate'}
            </button>
          </div>

          {/* Subtask list */}
          <div className={styles.subtaskList}>
            {(task.subtasks || []).map(sub => (
              <div key={sub.id} className={styles.subtaskItem}>
                {/* Checkbox */}
                <div
                  className={`${styles.checkbox} ${sub.done ? styles.checkboxDone : ''}`}
                  onClick={() => toggleSub(sub.id)}
                >
                  {sub.done && '✓'}
                </div>
                <span className={`${styles.subtaskTitle} ${sub.done ? styles.subtaskDone : ''}`}>
                  {sub.title}
                </span>
              </div>
            ))}
          </div>

          {/* Add subtask input */}
          <div className={styles.addSubRow}>
            <input
              className={styles.addSubInput}
              placeholder="Add subtask..."
              value={newSub}
              onChange={e => setNewSub(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addSubtask()}
            />
            <button className={styles.addSubBtn} onClick={addSubtask}>+</button>
          </div>
        </div>

        {/* ---- Comments ---- */}
        <div className={styles.section}>
          <div className={styles.sectionTitle}>Comments</div>

          {(task.comments || []).map(c => {
            const member = team.find(m => m.id === c.userId)
            return (
              <div key={c.id} className={styles.comment}>
                <div
                  className={styles.commentAvatar}
                  style={{ background: (member?.color || 'var(--accent)') + '22', color: member?.color || 'var(--accent)' }}
                >
                  {member?.avatar || 'U'}
                </div>
                <div className={styles.commentBody}>
                  <div className={styles.commentMeta}>
                    <span className={styles.commentName}>{member?.name || 'User'}</span>
                    <span className={styles.commentTime}>{c.time}</span>
                  </div>
                  <div className={styles.commentText}>{c.text}</div>
                </div>
              </div>
            )
          })}

          {/* Comment input */}
          <div className={styles.commentInputRow}>
            <input
              className={styles.commentInput}
              placeholder="Add a comment..."
              value={comment}
              onChange={e => setComment(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addComment()}
            />
            <button className={styles.commentSendBtn} onClick={addComment}>➤</button>
          </div>
        </div>

        {/* ---- Delete button ---- */}
        <button
          className={styles.deleteBtn}
          onClick={() => {
            actions.deleteTask(task.id)
            onClose()
            toast.success('Task deleted')
          }}
        >
          Delete Task
        </button>
      </div>
    </div>
  )
}
