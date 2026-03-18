// ============================================================
// src/context/AppContext.jsx
// Global state management using React Context + useReducer
// All tasks, team members, documents, messages live here
// Child components read/update this state via useAppContext()
// ============================================================

import React, { createContext, useContext, useReducer, useState, useEffect } from 'react'

// ---- Initial seed data (replace with API calls later) ----

const INITIAL_TEAM = [
  { id: 1, name: 'Aryan Kumar',   role: 'Team Lead',        avatar: 'AK', color: 'var(--accent)', email: 'aryan@taskai.com',   status: 'online' },
  { id: 2, name: 'Meera Rathi',   role: 'Frontend Dev',     avatar: 'MR', color: 'var(--teal)', email: 'meera@taskai.com',   status: 'online' },
  { id: 3, name: 'Jay Shah',      role: 'Backend Dev',      avatar: 'JS', color: 'var(--red)', email: 'jay@taskai.com',     status: 'away'   },
  { id: 4, name: 'Priya Nair',    role: 'AI/ML Engineer',   avatar: 'PN', color: 'var(--amber)', email: 'priya@taskai.com',   status: 'offline'},
  { id: 5, name: 'Rahul Desai',   role: 'UI/UX Designer',   avatar: 'RD', color: 'var(--green)', email: 'rahul@taskai.com',   status: 'online' },
]

const INITIAL_TASKS = [
  {
    id: 1, title: 'Literature Review — AI Systems',
    desc: 'Survey 20 papers on AI-assisted project management. Focus on 2020–2024.',
    priority: 'high', status: 'inprogress', progress: 65,
    dueDate: '2024-12-15', assignees: [1, 2], tags: ['research', 'ai'],
    subtasks: [
      { id: 's1', title: 'Collect 20 research papers', done: true  },
      { id: 's2', title: 'Summarize key findings',     done: true  },
      { id: 's3', title: 'Write comparison matrix',    done: false },
      { id: 's4', title: 'Draft literature section',   done: false },
    ],
    aiGenerated: true, createdAt: '2024-11-01', comments: [],
  },
  {
    id: 2, title: 'Database Schema Design',
    desc: 'Design normalized schema for tasks, users, projects. Include ERD.',
    priority: 'medium', status: 'inprogress', progress: 40,
    dueDate: '2024-12-18', assignees: [3], tags: ['backend', 'database'],
    subtasks: [
      { id: 's5', title: 'Define entities',       done: true  },
      { id: 's6', title: 'Draw ERD diagram',       done: false },
      { id: 's7', title: 'Write SQL migrations',   done: false },
    ],
    aiGenerated: false, createdAt: '2024-11-05', comments: [],
  },
  {
    id: 3, title: 'Claude API Integration',
    desc: 'Integrate Anthropic Claude API for smart suggestions, task creation, chat.',
    priority: 'high', status: 'inprogress', progress: 80,
    dueDate: '2024-12-10', assignees: [1, 4], tags: ['ai', 'backend', 'api'],
    subtasks: [
      { id: 's8',  title: 'Setup API client',        done: true  },
      { id: 's9',  title: 'Task generation endpoint', done: true  },
      { id: 's10', title: 'Chat streaming',           done: true  },
      { id: 's11', title: 'Document analysis',        done: false },
    ],
    aiGenerated: true, createdAt: '2024-11-08', comments: [],
  },
  {
    id: 4, title: 'UI/UX Wireframes v2',
    desc: 'Create high-fidelity Figma wireframes for all 8 screens.',
    priority: 'medium', status: 'inprogress', progress: 30,
    dueDate: '2024-12-20', assignees: [5], tags: ['design', 'frontend'],
    subtasks: [
      { id: 's12', title: 'Dashboard wireframe',  done: true  },
      { id: 's13', title: 'Board view wireframe',  done: false },
      { id: 's14', title: 'Team page wireframe',   done: false },
      { id: 's15', title: 'Mobile wireframes',     done: false },
    ],
    aiGenerated: false, createdAt: '2024-11-10', comments: [],
  },
  {
    id: 5, title: 'User Authentication Module',
    desc: 'Build JWT-based auth with login, register, password reset.',
    priority: 'high', status: 'todo', progress: 0,
    dueDate: '2024-12-22', assignees: [3], tags: ['backend', 'security'],
    subtasks: [], aiGenerated: false, createdAt: '2024-11-12', comments: [],
  },
  {
    id: 6, title: 'Write Abstract & Introduction',
    desc: 'Draft the abstract (300 words) and introduction chapter (2000 words).',
    priority: 'medium', status: 'todo', progress: 0,
    dueDate: '2024-12-28', assignees: [1], tags: ['writing', 'report'],
    subtasks: [], aiGenerated: true, createdAt: '2024-11-14', comments: [],
  },
  {
    id: 7, title: 'Deployment Setup — Vercel + Railway',
    desc: 'Configure CI/CD pipeline and production environment.',
    priority: 'low', status: 'todo', progress: 0,
    dueDate: '2025-01-05', assignees: [3, 2], tags: ['devops'],
    subtasks: [], aiGenerated: false, createdAt: '2024-11-15', comments: [],
  },
  {
    id: 8, title: 'Project Proposal Slide Deck',
    desc: '20-slide presentation for supervisor review.',
    priority: 'high', status: 'review', progress: 95,
    dueDate: '2024-12-08', assignees: [1, 5], tags: ['presentation'],
    subtasks: [], aiGenerated: false, createdAt: '2024-10-20', comments: [],
  },
  {
    id: 9, title: 'Competitor Analysis',
    desc: 'Analyse Notion, Asana, Monday.com vs our product.',
    priority: 'medium', status: 'review', progress: 90,
    dueDate: '2024-12-12', assignees: [2], tags: ['research'],
    subtasks: [], aiGenerated: true, createdAt: '2024-10-25', comments: [],
  },
  {
    id: 10, title: 'Initial Prototype',
    desc: 'Working clickable prototype in React.',
    priority: 'high', status: 'done', progress: 100,
    dueDate: '2024-11-30', assignees: [1, 2, 5], tags: ['frontend'],
    subtasks: [], aiGenerated: false, createdAt: '2024-10-10', comments: [],
  },
  {
    id: 11, title: 'Tech Stack Decision',
    desc: 'Finalise React + Node + PostgreSQL + Anthropic.',
    priority: 'medium', status: 'done', progress: 100,
    dueDate: '2024-11-20', assignees: [1], tags: ['planning'],
    subtasks: [], aiGenerated: false, createdAt: '2024-10-05', comments: [],
  },
  {
    id: 12, title: 'Define MVP Features',
    desc: 'Agree on 10 core features for the MVP scope.',
    priority: 'high', status: 'done', progress: 100,
    dueDate: '2024-11-18', assignees: [1, 3], tags: ['planning'],
    subtasks: [], aiGenerated: false, createdAt: '2024-10-01', comments: [],
  },
  {
    id: 13, title: 'Performance Benchmarking',
    desc: 'Load test API with 500 concurrent users.',
    priority: 'low', status: 'backlog', progress: 0,
    dueDate: '2025-01-10', assignees: [3], tags: ['testing'],
    subtasks: [], aiGenerated: false, createdAt: '2024-11-20', comments: [],
  },
  {
    id: 14, title: 'User Testing Sessions',
    desc: 'Conduct 5 usability tests with target users.',
    priority: 'high', status: 'backlog', progress: 0,
    dueDate: '2025-01-15', assignees: [1, 5], tags: ['ux', 'research'],
    subtasks: [], aiGenerated: true, createdAt: '2024-11-22', comments: [],
  },
  {
    id: 15, title: 'Mobile Responsiveness',
    desc: 'Make all pages work on mobile (320px–768px).',
    priority: 'medium', status: 'backlog', progress: 0,
    dueDate: '2025-01-08', assignees: [2, 5], tags: ['frontend', 'design'],
    subtasks: [], aiGenerated: false, createdAt: '2024-11-23', comments: [],
  },
]

const INITIAL_MESSAGES = {
  // General channel messages
  general: [
    { id: 1, userId: 2, text: 'Hey team! UI wireframes v2 are 30% done 🎨', time: '10:22 AM', type: 'text' },
    { id: 2, userId: 1, text: 'Great Meera! Can you share the Figma link?', time: '10:25 AM', type: 'text' },
    { id: 3, userId: 3, text: 'Database schema PR is ready for review.', time: '11:01 AM', type: 'text' },
    { id: 4, userId: 4, text: 'Claude API integration is almost done — just document analysis left.', time: '11:30 AM', type: 'text' },
    { id: 5, userId: 5, text: 'Quick question — what color palette are we finalising?', time: '12:00 PM', type: 'text' },
  ],
  ai: [
    { id: 1, userId: 0, text: 'Good morning team! Here are today\'s AI-generated insights:\n\n• "Claude API Integration" is 80% done and overdue — assign extra resource?\n• Jay has 1 task, capacity available.\n• 2 tasks need review sign-off before end of week.', time: '9:00 AM', type: 'ai' },
  ],
}

const INITIAL_DOCUMENTS = [
  { id: 1, name: 'Project Proposal v2.pdf',      size: '2.4 MB', type: 'pdf',  uploadedBy: 1, uploadedAt: '2024-11-10', analysed: true,  summary: 'Outlines the final year project scope, objectives, and methodology for building an AI-powered task management system.' },
  { id: 2, name: 'Literature Review Draft.docx', size: '1.1 MB', type: 'docx', uploadedBy: 1, uploadedAt: '2024-11-20', analysed: true,  summary: 'Covers 20 academic papers on AI project management. Key themes: NLP task creation, priority detection, and smart scheduling.' },
  { id: 3, name: 'ERD Database Schema.png',      size: '420 KB', type: 'image',uploadedBy: 3, uploadedAt: '2024-11-28', analysed: false, summary: null },
  { id: 4, name: 'UI Wireframes v1.fig',          size: '8.7 MB', type: 'figma',uploadedBy: 5, uploadedAt: '2024-11-30', analysed: false, summary: null },
]

// ---- State shape ----
const initialState = {
  // Current logged-in user (simulate auth)
  currentUser: INITIAL_TEAM[0],

  // All tasks
  tasks: INITIAL_TASKS,

  // Team members
  team: INITIAL_TEAM,

  // Chat messages per channel
  messages: INITIAL_MESSAGES,

  // Uploaded documents
  documents: INITIAL_DOCUMENTS,

  // AI assistant panel open/closed
  aiPanelOpen: false,

  // AI conversation history for the assistant panel
  aiConversation: [],

  // Counter for generating unique IDs
  nextId: 100,
}

// ---- Reducer — handles all state updates ----
// A reducer is a function: (currentState, action) => newState
function reducer(state, action) {
  switch (action.type) {

    // ---- Task actions ----

    case 'ADD_TASK':
      return {
        ...state,
        tasks: [...state.tasks, { ...action.task, id: state.nextId, createdAt: new Date().toISOString() }],
        nextId: state.nextId + 1,
      }

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.id ? { ...t, ...action.updates } : t),
      }

    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.id) }

    case 'MOVE_TASK':
      // Drag-drop: change task status (column)
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.id
            ? { ...t, status: action.newStatus, ...(action.newStatus === 'done' ? { progress: 100 } : {}) }
            : t
        ),
      }

    case 'TOGGLE_SUBTASK':
      return {
        ...state,
        tasks: state.tasks.map(t => {
          if (t.id !== action.taskId) return t
          const updatedSubtasks = t.subtasks.map(s =>
            s.id === action.subtaskId ? { ...s, done: !s.done } : s
          )
          // Auto-calc progress from subtask completion
          const done = updatedSubtasks.filter(s => s.done).length
          const progress = updatedSubtasks.length ? Math.round((done / updatedSubtasks.length) * 100) : t.progress
          return { ...t, subtasks: updatedSubtasks, progress }
        }),
      }

    case 'ADD_SUBTASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.taskId
            ? { ...t, subtasks: [...t.subtasks, { id: 's' + state.nextId, title: action.title, done: false }] }
            : t
        ),
        nextId: state.nextId + 1,
      }

    // ---- Team actions ----

    case 'ADD_MEMBER':
      return {
        ...state,
        team: [...state.team, { ...action.member, id: state.nextId }],
        nextId: state.nextId + 1,
      }

    case 'UPDATE_MEMBER':
      return {
        ...state,
        team: state.team.map(m => m.id === action.id ? { ...m, ...action.updates } : m),
      }

    // ---- Chat actions ----

    case 'SEND_MESSAGE':
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.channel]: [
            ...(state.messages[action.channel] || []),
            { id: state.nextId, userId: action.userId, text: action.text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), type: action.msgType || 'text' }
          ],
        },
        nextId: state.nextId + 1,
      }

    // ---- Document actions ----

    case 'ADD_DOCUMENT':
      return {
        ...state,
        documents: [...state.documents, { ...action.doc, id: state.nextId, uploadedAt: new Date().toISOString() }],
        nextId: state.nextId + 1,
      }

    case 'UPDATE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.map(d => d.id === action.id ? { ...d, ...action.updates } : d),
      }

    // ---- AI Panel ----

    case 'TOGGLE_AI_PANEL':
      return { ...state, aiPanelOpen: !state.aiPanelOpen }

    case 'SET_AI_PANEL':
      return { ...state, aiPanelOpen: action.open }

    case 'ADD_AI_MESSAGE':
      return { ...state, aiConversation: [...state.aiConversation, action.message] }

    case 'CLEAR_AI_CONVERSATION':
      return { ...state, aiConversation: [] }

    case 'SET_USER':
      return { ...state, currentUser: action.user }

    default:
      return state
  }
}

// ---- Context ----
const AppContext = createContext(null)

// AppProvider wraps the whole app so every component can access state
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Theme state
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('taskai-theme') || 'dark'
  })

  // Sync theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('taskai-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark')
  }

  // Get current user from stored data first (instant, no flash)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('taskai-user')
      if (stored) return JSON.parse(stored)
      const legacy = localStorage.getItem('user')
      if (legacy) return JSON.parse(legacy)
      return null
    } catch { return null }
  })

  // Then verify with backend and update
  useEffect(() => {
    const syncUser = () => {
      try {
        const stored = localStorage.getItem('taskai-user') || localStorage.getItem('user')
        if (stored) setCurrentUser(JSON.parse(stored))
        else setCurrentUser(null)
      } catch { setCurrentUser(null) }
    }

    // Initial sync
    syncUser()

    // Listen for changes from other tabs/contexts
    window.addEventListener('storage', syncUser)
    
    // Polling as fallback for same-tab changes if events don't fire
    const interval = setInterval(syncUser, 1000)

    return () => {
      window.removeEventListener('storage', syncUser)
      clearInterval(interval)
    }
  }, [])

  // Background verification
  useEffect(() => {
    const token = localStorage.getItem('token') || localStorage.getItem('taskai-token')
    if (!token) return

    fetch('http://localhost:5000/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(r => r.json())
    .then(data => {
      if (data.user) {
        setCurrentUser(data.user)
        localStorage.setItem('taskai-user', JSON.stringify(data.user))
        localStorage.setItem('user', JSON.stringify(data.user))
      }
    })
    .catch(() => {})
  }, [currentUser?.id]) // Re-verify if id changes

  // Overlay authenticated user onto state
  const hasToken = !!(localStorage.getItem('token') || localStorage.getItem('taskai-token'))
  const mergedState = {
    ...state,
    currentUser: currentUser || (hasToken ? null : state.currentUser)
  }

  // Helper dispatch functions (cleaner API for components)
  const actions = {
    addTask:        (task)                    => dispatch({ type: 'ADD_TASK', task }),
    updateTask:     (id, updates)             => dispatch({ type: 'UPDATE_TASK', id, updates }),
    deleteTask:     (id)                      => dispatch({ type: 'DELETE_TASK', id }),
    moveTask:       (id, newStatus)           => dispatch({ type: 'MOVE_TASK', id, newStatus }),
    toggleSubtask:  (taskId, subtaskId)       => dispatch({ type: 'TOGGLE_SUBTASK', taskId, subtaskId }),
    addSubtask:     (taskId, title)           => dispatch({ type: 'ADD_SUBTASK', taskId, title }),
    addMember:      (member)                  => dispatch({ type: 'ADD_MEMBER', member }),
    updateMember:   (id, updates)             => dispatch({ type: 'UPDATE_MEMBER', id, updates }),
    sendMessage:    (channel, userId, text, msgType) => dispatch({ type: 'SEND_MESSAGE', channel, userId, text, msgType }),
    addDocument:    (doc)                     => dispatch({ type: 'ADD_DOCUMENT', doc }),
    updateDocument: (id, updates)             => dispatch({ type: 'UPDATE_DOCUMENT', id, updates }),
    toggleAIPanel:  ()                        => dispatch({ type: 'TOGGLE_AI_PANEL' }),
    setAIPanel:     (open)                    => dispatch({ type: 'SET_AI_PANEL', open }),
    addAIMessage:   (message)                 => dispatch({ type: 'ADD_AI_MESSAGE', message }),
    clearAIConv:    ()                        => dispatch({ type: 'CLEAR_AI_CONVERSATION' }),
    setUser:        (user)                    => setCurrentUser(user),
    toggleTheme:    toggleTheme,
    setTheme:       setTheme,
  }

  return (
    <AppContext.Provider value={{ state: mergedState, actions, theme }}>
      {children}
    </AppContext.Provider>
  )
}

// Custom hook — use this in any component: const { state, actions } = useAppContext()
export function useAppContext() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useAppContext must be used inside <AppProvider>')
  return ctx
}
