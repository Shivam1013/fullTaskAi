// ============================================================
// src/components/board/AddTaskModal.jsx
// Modal dialog for manually creating a new task.
// Fields: title, description, priority, status, due date,
//         assign to (multi-select), tags
// ============================================================

import React, { useState } from 'react'
import styles from './AddTaskModal.module.css'

export default function AddTaskModal({ defaultStatus, team, onClose, onAdd }) {

  // Form state — each field maps to a task property
  const [form, setForm] = useState({
    title:     '',
    desc:      '',
    priority:  'medium',
    status:    defaultStatus || 'todo',
    dueDate:   '',
    tags:      '',
    assignees: [],
  })

  // Update a single field
  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  // Toggle an assignee by member ID
  function toggleAssignee(id) {
    set('assignees',
      form.assignees.includes(id)
        ? form.assignees.filter(x => x !== id)
        : [...form.assignees, id]
    )
  }

  // Submit form
  function handleSubmit() {
    if (!form.title.trim()) return

    // Convert comma-separated tags string to array
    const tagsArray = form.tags
      .split(',')
      .map(t => t.trim())
      .filter(Boolean)

    onAdd({
      title:     form.title.trim(),
      desc:      form.desc.trim(),
      priority:  form.priority,
      status:    form.status,
      dueDate:   form.dueDate,
      tags:      tagsArray,
      assignees: form.assignees,
      subtasks:  [],
    })
  }

  return (
    // Backdrop — click outside to close
    <div className={styles.backdrop} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className={styles.modal}>

        {/* Header */}
        <div className={styles.header}>
          <span className={styles.title}>New Task</span>
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {/* ---- Form ---- */}
        <div className={styles.body}>

          {/* Title */}
          <div className={styles.field}>
            <label className={styles.label}>TITLE *</label>
            <input
              className={styles.input}
              placeholder="What needs to be done?"
              value={form.title}
              onChange={e => set('title', e.target.value)}
              autoFocus
            />
          </div>

          {/* Description */}
          <div className={styles.field}>
            <label className={styles.label}>DESCRIPTION</label>
            <textarea
              className={styles.textarea}
              placeholder="Add more details..."
              value={form.desc}
              onChange={e => set('desc', e.target.value)}
              rows={3}
            />
          </div>

          {/* Priority + Status row */}
          <div className={styles.row}>
            <div className={styles.field}>
              <label className={styles.label}>PRIORITY</label>
              <select className={styles.select} value={form.priority} onChange={e => set('priority', e.target.value)}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>STATUS</label>
              <select className={styles.select} value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="backlog">Backlog</option>
                <option value="todo">To Do</option>
                <option value="inprogress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>DUE DATE</label>
              <input
                type="date"
                className={styles.input}
                value={form.dueDate}
                onChange={e => set('dueDate', e.target.value)}
              />
            </div>
          </div>

          {/* Assign to */}
          <div className={styles.field}>
            <label className={styles.label}>ASSIGN TO</label>
            <div className={styles.assigneeGrid}>
              {team.map(member => (
                <div
                  key={member.id}
                  className={`${styles.assigneeChip} ${form.assignees.includes(member.id) ? styles.assigneeOn : ''}`}
                  style={form.assignees.includes(member.id) ? { borderColor: member.color, background: `color-mix(in srgb, ${member.color}, transparent 85%)` } : {}}
                  onClick={() => toggleAssignee(member.id)}
                >
                  <span
                    style={{ background: `color-mix(in srgb, ${member.color}, transparent 85%)`, color: member.color }}
                    className={styles.assigneeAvatar}
                  >
                    {member.avatar}
                  </span>
                  {member.name.split(' ')[0]}
                </div>
              ))}
            </div>
          </div>

          {/* Tags */}
          <div className={styles.field}>
            <label className={styles.label}>TAGS (comma separated)</label>
            <input
              className={styles.input}
              placeholder="e.g. frontend, api, research"
              value={form.tags}
              onChange={e => set('tags', e.target.value)}
            />
          </div>
        </div>

        {/* Footer buttons */}
        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button
            className={styles.createBtn}
            onClick={handleSubmit}
            disabled={!form.title.trim()}
          >
            Create Task
          </button>
        </div>
      </div>
    </div>
  )
}
