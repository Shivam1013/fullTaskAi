// ============================================================
// src/pages/BoardPage.jsx
// The main Kanban board page.
// Features:
//   - Drag-and-drop task cards between columns
//   - Add task modal with AI natural language input
//   - Task detail panel (click a card)
//   - AI-powered subtask generation
//   - Filter by priority, assignee, tags
// ============================================================

import React, { useState, useCallback } from 'react'
import { useAppContext } from '../context/AppContext'
import { generateTaskFromDescription, generateSubtasks } from '../utils/aiService'
import TaskCard from '../components/board/TaskCard'
import TaskDetailPanel from '../components/board/TaskDetailPanel'
import AddTaskModal from '../components/board/AddTaskModal'
import toast from 'react-hot-toast'
import styles from './BoardPage.module.css'

// ---- Column definitions ----
// Each column has a status key (matches task.status), label, and colour dot
const COLUMNS = [
  { id: 'backlog',    label: 'Backlog',     color: 'var(--col-backlog)'    },
  { id: 'todo',       label: 'To Do',       color: 'var(--col-todo)'       },
  { id: 'inprogress', label: 'In Progress', color: 'var(--col-inprogress)' },
  { id: 'review',     label: 'Review',      color: 'var(--col-review)'     },
  { id: 'done',       label: 'Done',        color: 'var(--col-done)'       },
]

export default function BoardPage() {
  const { state, actions } = useAppContext()

  // ---- Local UI state ----
  const [selectedTask, setSelectedTask]     = useState(null)   // task detail panel
  const [showAddModal, setShowAddModal]     = useState(false)
  const [addModalStatus, setAddModalStatus] = useState('todo') // which column to add to
  const [filterPrio, setFilterPrio]         = useState('all')
  const [aiInput, setAiInput]               = useState('')     // natural language input
  const [aiLoading, setAiLoading]           = useState(false)

  // Currently dragged task id
  const [dragId, setDragId] = useState(null)

  // ---- Filter tasks per column ----
  function getColumnTasks(columnId) {
    return state.tasks.filter(t => {
      if (t.status !== columnId) return false
      if (filterPrio !== 'all' && t.priority !== filterPrio) return false
      return true
    })
  }

  // ---- Drag and drop handlers ----
  function onDragStart(taskId) {
    setDragId(taskId)
  }

  function onDrop(columnId) {
    if (dragId == null) return
    actions.moveTask(dragId, columnId)
    setDragId(null)
    toast.success(`Task moved to ${COLUMNS.find(c => c.id === columnId)?.label}`)
  }

  // ---- AI natural language task creation ----
  async function handleAICreateTask() {
    if (!aiInput.trim()) return
    setAiLoading(true)
    try {
      const taskData = await generateTaskFromDescription(aiInput, state.team)
      actions.addTask({
        ...taskData,
        status: 'todo',
        progress: 0,
        assignees: [],
        subtasks: (taskData.subtasks || []).map((s, i) => ({
          id: 's' + Date.now() + i,
          title: s,
          done: false,
        })),
        comments: [],
        aiGenerated: true,
      })
      setAiInput('')
      toast.success('✦ AI created task: ' + taskData.title)
    } catch (err) {
      toast.error('AI task creation failed')
    } finally {
      setAiLoading(false)
    }
  }

  // ---- Open add modal for specific column ----
  function openAddModal(status) {
    setAddModalStatus(status)
    setShowAddModal(true)
  }

  return (
    <div className={styles.page}>

      {/* ---- Page header ---- */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Project Board</h1>
          <p className={styles.subtitle}>{state.tasks.length} tasks · {state.team.length} members</p>
        </div>

        <div className={styles.headerRight}>
          {/* Priority filter */}
          <select
            className={styles.filterSelect}
            value={filterPrio}
            onChange={e => setFilterPrio(e.target.value)}
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <button className={styles.addBtn} onClick={() => openAddModal('todo')}>
            + Add Task
          </button>
        </div>
      </div>

      {/* ---- AI Natural Language Input ----
          Type any task description and AI structures it automatically */}
      <div className={styles.aiBar}>
        <span className={styles.aiBarIcon}>✦</span>
        <input
          className={styles.aiBarInput}
          placeholder='Describe a task in plain English... e.g. "Build login page with JWT auth by next Friday" '
          value={aiInput}
          onChange={e => setAiInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAICreateTask()}
          disabled={aiLoading}
        />
        <button
          className={styles.aiBarBtn}
          onClick={handleAICreateTask}
          disabled={aiLoading || !aiInput.trim()}
        >
          {aiLoading ? '✦ Creating...' : '✦ Create with AI'}
        </button>
      </div>

      {/* ---- Kanban Board ---- */}
      <div className={styles.board}>
        {COLUMNS.map(col => {
          const columnTasks = getColumnTasks(col.id)

          return (
            <div
              key={col.id}
              className={styles.column}
              // Allow dropping by preventing default
              onDragOver={e => e.preventDefault()}
              onDrop={() => onDrop(col.id)}
            >
              {/* Column header */}
              <div className={styles.colHeader}>
                <span className={styles.colDot} style={{ background: col.color }} />
                <span className={styles.colLabel}>{col.label}</span>
                <span className={styles.colCount}>{columnTasks.length}</span>
              </div>

              {/* Task cards */}
              <div className={styles.colBody}>
                {columnTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    team={state.team}
                    onDragStart={() => onDragStart(task.id)}
                    onClick={() => setSelectedTask(task)}
                    isSelected={selectedTask?.id === task.id}
                  />
                ))}

                {/* Empty state */}
                {columnTasks.length === 0 && (
                  <div className={styles.emptyCol}>
                    Drop tasks here
                  </div>
                )}
              </div>

              {/* Add task button per column */}
              <button
                className={styles.colAddBtn}
                onClick={() => openAddModal(col.id)}
              >
                + Add task
              </button>
            </div>
          )
        })}
      </div>

      {/* ---- Task Detail Side Panel ---- */}
      {selectedTask && (
        <TaskDetailPanel
          task={selectedTask}
          team={state.team}
          onClose={() => setSelectedTask(null)}
          onUpdate={(updates) => {
            actions.updateTask(selectedTask.id, updates)
            setSelectedTask(prev => ({ ...prev, ...updates }))
          }}
        />
      )}

      {/* ---- Add Task Modal ---- */}
      {showAddModal && (
        <AddTaskModal
          defaultStatus={addModalStatus}
          team={state.team}
          onClose={() => setShowAddModal(false)}
          onAdd={(taskData) => {
            actions.addTask({
              ...taskData,
              progress: 0,
              comments: [],
              aiGenerated: false,
            })
            setShowAddModal(false)
            toast.success('Task created!')
          }}
        />
      )}
    </div>
  )
}
