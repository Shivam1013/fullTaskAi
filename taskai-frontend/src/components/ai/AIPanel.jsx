// ============================================================
// src/components/ai/AIPanel.jsx
// Floating AI assistant panel that slides in from the right.
// Features:
//   - Multi-turn conversation with Claude AI
//   - Quick suggestion chips
//   - Natural language task creation
//   - Project insights on demand
// ============================================================

import React, { useState, useRef, useEffect } from 'react'
import { useAppContext } from '../../context/AppContext'
import { chatWithAI, generateTaskFromDescription, getAIInsights } from '../../utils/aiService'
import toast from 'react-hot-toast'
import styles from './AIPanel.module.css'

// Quick suggestion chips — one click sends the prompt
const SUGGESTIONS = [
  'Summarise the project',
  "What's overdue?",
  'Suggest task priority order',
  'Who has spare capacity?',
  'Generate subtasks for API Integration',
  'Distribute unassigned tasks',
]

export default function AIPanel() {
  const { state, actions } = useAppContext()

  // Local state for the chat input and loading indicator
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)

  // Ref to auto-scroll to the latest message
  const messagesEndRef = useRef(null)

  // Scroll to bottom whenever a new message is added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.aiConversation])

  // Show welcome message when panel first opens
  useEffect(() => {
    if (state.aiConversation.length === 0) {
      actions.addAIMessage({
        role: 'assistant',
        content: `Hi! I'm your **TaskAI assistant** ✦\n\nI can help you:\n• Create tasks from descriptions\n• Analyse priorities and risks\n• Distribute work across the team\n• Answer questions about your project\n\nWhat would you like to do?`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })
    }
  }, [])

  // ---- Send a message to Claude ----
  async function sendMessage(text) {
    const trimmed = (text || input).trim()
    if (!trimmed || loading) return

    setInput('')

    // Add user message to conversation
    const userMsg = {
      role: 'user',
      content: trimmed,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    actions.addAIMessage(userMsg)
    setLoading(true)

    try {
      // Build the messages array for the API (role + content pairs only)
      const apiMessages = [...state.aiConversation, userMsg]
        .filter(m => m.role === 'user' || m.role === 'assistant')
        .map(m => ({ role: m.role, content: m.content }))

      // Call Claude with full conversation history
      const response = await chatWithAI(apiMessages, state.tasks, state.team)

      actions.addAIMessage({
        role: 'assistant',
        content: response,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })

      // Check if user wants to create a task from description
      if (trimmed.toLowerCase().includes('create task') || trimmed.toLowerCase().includes('add task')) {
        const desc = trimmed.replace(/create task|add task/gi, '').trim()
        if (desc) {
          const taskData = await generateTaskFromDescription(desc, state.team)
          actions.addTask({
            ...taskData,
            status: 'todo',
            progress: 0,
            subtasks: (taskData.subtasks || []).map((s, i) => ({ id: 's' + i, title: s, done: false })),
            assignees: [],
            comments: [],
            aiGenerated: true,
          })
          toast.success('✦ AI created a new task!')
        }
      }

    } catch (err) {
      actions.addAIMessage({
        role: 'assistant',
        content: 'Sorry, I had trouble connecting. Please check your API key in the .env file.',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true,
      })
    } finally {
      setLoading(false)
    }
  }

  // ---- Get AI project insights ----
  async function getInsights() {
    setLoading(true)
    try {
      const insights = await getAIInsights(state.tasks, state.team)
      const text = `**Project Analysis** ✦\n\nRisk level: **${insights.riskLevel.toUpperCase()}**\n\n${insights.weekSummary}\n\n**Recommendations:**\n${insights.recommendations.map(r => `• ${r}`).join('\n')}\n\n**Overdue tasks:** ${insights.overdueTasks.length > 0 ? insights.overdueTasks.join(', ') : 'None!'}`
      actions.addAIMessage({
        role: 'assistant',
        content: text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      })
    } catch (e) {
      toast.error('Could not get insights')
    } finally {
      setLoading(false)
    }
  }

  // Handle Enter key in textarea (Enter sends, Shift+Enter = new line)
  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  // Render a single message bubble
  function renderMessage(msg, i) {
    const isUser = msg.role === 'user'
    const isAI   = msg.role === 'assistant'

    return (
      <div key={i} className={`${styles.msgRow} ${isUser ? styles.userRow : ''}`}>
        {/* AI avatar for assistant messages */}
        {isAI && (
          <div className={styles.aiBubbleIcon}>✦</div>
        )}

        <div className={`${styles.bubble} ${isUser ? styles.userBubble : styles.aiBubble} ${msg.isError ? styles.errorBubble : ''}`}>
          {/* Render simple markdown-like formatting */}
          <div className={styles.bubbleText}>
            {renderMarkdown(msg.content)}
          </div>
          <div className={styles.msgTime}>{msg.time}</div>
        </div>
      </div>
    )
  }

  // Very simple markdown renderer (bold + line breaks)
  function renderMarkdown(text) {
    return text.split('\n').map((line, i) => (
      <span key={i}>
        {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
          part.startsWith('**') && part.endsWith('**')
            ? <strong key={j}>{part.slice(2, -2)}</strong>
            : part
        )}
        {i < text.split('\n').length - 1 && <br />}
      </span>
    ))
  }

  return (
    <div className={`${styles.panel} animate-slideIn`}>

      {/* ---- Header ---- */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.headerIcon}>✦</span>
          <div>
            <div className={styles.headerTitle}>TaskAI Assistant</div>
            <div className={styles.headerSub}>Powered by Claude</div>
          </div>
        </div>
        <div className={styles.headerActions}>
          {/* Get insights button */}
          <button className={styles.insightBtn} onClick={getInsights} title="Get AI project insights">
            Insights
          </button>
          {/* Clear conversation */}
          <button className={styles.clearBtn} onClick={actions.clearAIConv} title="Clear conversation">
            ⟳
          </button>
          {/* Close panel */}
          <button className={styles.closeBtn} onClick={actions.toggleAIPanel} title="Close AI panel">
            ✕
          </button>
        </div>
      </div>

      {/* ---- Messages ---- */}
      <div className={styles.messages}>
        {state.aiConversation.map(renderMessage)}

        {/* Loading indicator while AI is thinking */}
        {loading && (
          <div className={styles.msgRow}>
            <div className={styles.aiBubbleIcon}>✦</div>
            <div className={`${styles.bubble} ${styles.aiBubble}`}>
              <div className={styles.thinking}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </div>
            </div>
          </div>
        )}

        {/* Auto-scroll anchor */}
        <div ref={messagesEndRef} />
      </div>

      {/* ---- Quick suggestion chips ---- */}
      <div className={styles.suggestions}>
        {SUGGESTIONS.map(s => (
          <button
            key={s}
            className={styles.chip}
            onClick={() => sendMessage(s)}
            disabled={loading}
          >
            {s}
          </button>
        ))}
      </div>

      {/* ---- Input area ---- */}
      <div className={styles.inputArea}>
        <textarea
          className={styles.input}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AI anything... (Enter to send, Shift+Enter for new line)"
          rows={2}
          disabled={loading}
        />
        <button
          className={styles.sendBtn}
          onClick={() => sendMessage()}
          disabled={loading || !input.trim()}
          title="Send message"
        >
          {loading ? '...' : '➤'}
        </button>
      </div>

      {/* API key notice */}
      {!import.meta.env.VITE_ANTHROPIC_API_KEY && (
        <div className={styles.apiNotice}>
          ⚠ Add <code>VITE_ANTHROPIC_API_KEY</code> to .env for live AI
        </div>
      )}
    </div>
  )
}
