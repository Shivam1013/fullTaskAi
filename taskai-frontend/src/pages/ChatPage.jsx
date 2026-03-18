// ============================================================
// src/pages/ChatPage.jsx
// Team chat page with multiple channels.
// Channels: #general, #ai-updates, private DMs
// Features: send messages, AI-generated updates, @mentions
// ============================================================

import React, { useState, useRef, useEffect } from 'react'
import { useAppContext } from '../context/AppContext'
import styles from './ChatPage.module.css'

// Available channels
const CHANNELS = [
  { id: 'general', label: '# general',    description: 'Team-wide announcements' },
  { id: 'ai',      label: '✦ ai-updates', description: 'AI-generated insights'    },
]

export default function ChatPage() {
  const { state, actions } = useAppContext()
  const [activeChannel, setActiveChannel] = useState('general')
  const [input, setInput] = useState('')
  const [activeDM, setActiveDM] = useState(null)   // null = channel, memberId = DM
  const messagesEndRef = useRef(null)

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [state.messages, activeChannel, activeDM])

  // Get messages for current view
  function getCurrentMessages() {
    if (activeDM) {
      // DM messages: key = "dm_<min>_<max>" to ensure same key for both users
      const dmKey = `dm_${Math.min(1, activeDM)}_${Math.max(1, activeDM)}`
      return state.messages[dmKey] || []
    }
    return state.messages[activeChannel] || []
  }

  // Send message
  function sendMessage() {
    if (!input.trim()) return
    const channel = activeDM
      ? `dm_${Math.min(1, activeDM)}_${Math.max(1, activeDM)}`
      : activeChannel
    actions.sendMessage(channel, state.currentUser.id, input.trim())
    setInput('')
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const messages = getCurrentMessages()
  const currentChannelObj = CHANNELS.find(c => c.id === activeChannel)
  const dmMember = activeDM ? state.team.find(m => m.id === activeDM) : null

  return (
    <div className={styles.layout}>

      {/* ---- Left: channel/DM list ---- */}
      <div className={styles.sidebar}>
        <div className={styles.sidebarTitle}>Channels</div>
        {CHANNELS.map(ch => (
          <div
            key={ch.id}
            className={`${styles.channelItem} ${!activeDM && activeChannel === ch.id ? styles.channelActive : ''}`}
            onClick={() => { setActiveChannel(ch.id); setActiveDM(null) }}
          >
            <span>{ch.label}</span>
            {ch.id === 'ai' && <span className={styles.aiBadge}>AI</span>}
          </div>
        ))}

        <div className={styles.sidebarTitle} style={{ marginTop: '1rem' }}>Direct Messages</div>
        {state.team.filter(m => m.id !== state.currentUser.id).map(member => (
          <div
            key={member.id}
            className={`${styles.dmItem} ${activeDM === member.id ? styles.channelActive : ''}`}
            onClick={() => setActiveDM(member.id)}
          >
            {/* Online indicator */}
            <span
              className={styles.dmDot}
              style={{ background: member.status === 'online' ? 'var(--green)' : member.status === 'away' ? 'var(--amber)' : 'var(--text-muted)' }}
            />
            <span
              className={styles.dmAvatar}
              style={{ background: `color-mix(in srgb, ${member.color}, transparent 85%)`, color: member.color }}
            >
              {member.avatar}
            </span>
            <span className={styles.dmName}>{member.name.split(' ')[0]}</span>
          </div>
        ))}
      </div>

      {/* ---- Right: message thread ---- */}
      <div className={styles.thread}>

        {/* Thread header */}
        <div className={styles.threadHeader}>
          <div className={styles.threadTitle}>
            {activeDM ? dmMember?.name : currentChannelObj?.label}
          </div>
          <div className={styles.threadDesc}>
            {activeDM ? dmMember?.role : currentChannelObj?.description}
          </div>
        </div>

        {/* Message list */}
        <div className={styles.messages}>
          {messages.length === 0 && (
            <div className={styles.emptyState}>No messages yet. Say hello! 👋</div>
          )}

          {messages.map((msg, i) => {
            const sender = msg.userId === 0
              ? { name: 'TaskAI', avatar: '✦', color: 'var(--accent)' }
              : state.team.find(m => m.id === msg.userId)
            const isMe = msg.userId === state.currentUser.id
            const isAI = msg.type === 'ai'

            // Group consecutive messages from same sender (no repeat avatar)
            const prevMsg = messages[i - 1]
            const showHeader = !prevMsg || prevMsg.userId !== msg.userId

            return (
              <div key={msg.id} className={`${styles.msgGroup} ${isMe ? styles.msgMe : ''}`}>
                {showHeader && (
                  <div className={styles.msgHeader}>
                    {/* Avatar */}
                    <div
                      className={styles.msgAvatar}
                      style={
                        isAI
                          ? { background: 'linear-gradient(135deg, var(--accent), var(--teal))', color: 'white' }
                          : { background: (sender?.color || 'var(--accent)') + '22', color: sender?.color || 'var(--accent)' }
                      }
                    >
                      {isAI ? '✦' : sender?.avatar || 'U'}
                    </div>
                    <span className={styles.msgSender}>{sender?.name || 'Unknown'}</span>
                    <span className={styles.msgTime}>{msg.time}</span>
                  </div>
                )}

                {/* Message bubble */}
                <div className={`${styles.bubble} ${isMe ? styles.bubbleMe : ''} ${isAI ? styles.bubbleAI : ''}`}>
                  {msg.text.split('\n').map((line, j) => (
                    <span key={j}>{line}{j < msg.text.split('\n').length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            )
          })}

          <div ref={messagesEndRef} />
        </div>

        {/* Input area */}
        <div className={styles.inputArea}>
          <div className={styles.inputWrap}>
            <textarea
              className={styles.input}
              placeholder={activeDM
                ? `Message ${dmMember?.name}...`
                : `Message ${currentChannelObj?.label}...`
              }
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
            />
            <button className={styles.sendBtn} onClick={sendMessage} disabled={!input.trim()}>
              ➤
            </button>
          </div>
          <div className={styles.inputHint}>Press Enter to send · Shift+Enter for new line</div>
        </div>
      </div>
    </div>
  )
}
