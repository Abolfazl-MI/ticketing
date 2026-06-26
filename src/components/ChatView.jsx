import { useState, useEffect, useRef } from 'react'
import { useSocket } from '../context/SocketContext'
import { useAuth } from '../context/AuthContext'
import { fetchTicketMessages } from '../lib/api'
import { StatusBadge, Avatar, timeAgo, Spinner } from './UI'

export default function ChatView({ ticket }) {
  const { user } = useAuth()
  const { messages, addMessages, sendMessage, pickTicket, resolveTicket } = useSocket()
  const [input, setInput] = useState('')
  const [loadingMsgs, setLoadingMsgs] = useState(false)
  const [actionLoading, setActionLoading] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  const ticketMsgs = messages[ticket._id] || []
  const isSupport = user?.role === 'support'
  const myId = user?.sub || user?.id

  // Load messages when ticket changes
  useEffect(() => {
    if (!ticket?._id) return
    setLoadingMsgs(true)
    fetchTicketMessages(ticket._id)
      .then(msgs => addMessages(ticket._id, msgs))
      .catch(() => {}) // might 404 if no messages yet
      .finally(() => setLoadingMsgs(false))
    inputRef.current?.focus()
  }, [ticket._id])

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [ticketMsgs.length])

  function handleSend(e) {
    e?.preventDefault()
    const content = input.trim()
    if (!content) return
    sendMessage(ticket._id, content)
    setInput('')
  }

  async function handlePick() {
    setActionLoading(true)
    try { await pickTicket(ticket._id) } catch {}
    setActionLoading(false)
  }

  function handleResolve() {
    resolveTicket(ticket._id)
  }

  const canPick = isSupport && ticket.status === 'created'
  const canResolve = isSupport && ['assigned', 'inprogress'].includes(ticket.status)
  const resolved = ticket.status === 'resolved' || ticket.status === 'closed'

  return (
    <div style={s.root}>
      {/* Header */}
      <div style={s.header}>
        <div style={s.headerLeft}>
          <h2 style={s.ticketTitle}>{ticket.title}</h2>
          <StatusBadge status={ticket.status} />
        </div>
        <div style={s.headerRight}>
          {canPick && (
            <button onClick={handlePick} disabled={actionLoading} style={s.btn}>
              {actionLoading ? <Spinner size={12} /> : null}
              Pick ticket
            </button>
          )}
          {canResolve && (
            <button onClick={handleResolve} style={{ ...s.btn, ...s.btnSuccess }}>
              Mark resolved
            </button>
          )}
        </div>
      </div>

      {/* Description pill */}
      {ticket.description && (
        <div style={s.descBanner}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M8 7v4M8 5.5v.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <span>{ticket.description}</span>
        </div>
      )}

      {/* Messages */}
      <div style={s.messages}>
        {loadingMsgs ? (
          <div style={s.center}><Spinner size={20} /></div>
        ) : ticketMsgs.length === 0 ? (
          <div style={s.center}>
            <p style={{ color: 'var(--text-3)', fontSize: 13 }}>No messages yet. Start the conversation.</p>
          </div>
        ) : (
          ticketMsgs.map((msg) => {
            const senderId = msg.sender?._id?.toString?.() || msg.sender?.id
            const senderRole = msg.sender?.role
            const isMe = senderId === myId || (isSupport && senderRole === 'support') || (!isSupport && senderRole === 'user')
            return (
              <MessageBubble key={msg._id} msg={msg} isMe={isMe} />
            )
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!resolved ? (
        <form onSubmit={handleSend} style={s.inputBar}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder="Type a message…"
            style={s.input}
            onFocus={e => e.target.style.borderColor = 'var(--accent)'}
            onBlur={e => e.target.style.borderColor = 'var(--border-strong)'}
          />
          <button type="submit" disabled={!input.trim()} style={{
            ...s.sendBtn,
            opacity: input.trim() ? 1 : 0.4,
            cursor: input.trim() ? 'pointer' : 'not-allowed',
          }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M14 8L2 2l2.5 6L2 14l12-6z" fill="currentColor" />
            </svg>
          </button>
        </form>
      ) : (
        <div style={s.resolvedBar}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M3 8l3.5 3.5L13 4" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          This ticket is {ticket.status}
        </div>
      )}
    </div>
  )
}

function MessageBubble({ msg, isMe }) {
  const role = msg.sender?.role || 'user'
  const avatarColor = role === 'support' ? '#6366f1' : '#f59e0b'
  const name = role === 'support' ? 'Support' : 'You'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start', gap: 4 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, flexDirection: isMe ? 'row-reverse' : 'row' }}>
        {!isMe && <Avatar name={name} size={28} color={avatarColor} />}
        <div style={{
          maxWidth: '68%',
          padding: '10px 14px',
          borderRadius: isMe ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
          background: isMe ? 'var(--accent)' : 'var(--bg-3)',
          border: isMe ? 'none' : '1px solid var(--border)',
          color: isMe ? '#fff' : 'var(--text)',
          fontSize: 14,
          lineHeight: 1.55,
          wordBreak: 'break-word',
        }}>
          {msg.content}
        </div>
      </div>
      <span style={{ fontSize: 11, color: 'var(--text-3)', paddingLeft: isMe ? 0 : 36, paddingRight: isMe ? 0 : 0 }}>
        {timeAgo(msg.sentAt)}
      </span>
    </div>
  )
}

const s = {
  root: {
    display: 'flex', flexDirection: 'column',
    height: '100%', overflow: 'hidden',
  },
  header: {
    padding: '14px 20px',
    borderBottom: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    background: 'var(--bg-2)',
    flexShrink: 0,
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 },
  ticketTitle: { fontSize: 15, fontWeight: 600, letterSpacing: '-0.01em', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  headerRight: { display: 'flex', gap: 8, flexShrink: 0 },
  btn: {
    padding: '6px 14px',
    background: 'transparent',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-2)', fontSize: 12, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', gap: 6,
    transition: 'all 0.12s',
  },
  btnSuccess: {
    borderColor: 'rgba(34,197,94,0.35)',
    color: 'var(--success)',
  },
  descBanner: {
    margin: '12px 20px 0',
    padding: '10px 14px',
    background: 'var(--bg-3)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius)',
    fontSize: 13,
    display: 'flex', gap: 8,
    flexShrink: 0,
    color: 'var(--text-2)',
  },
  messages: {
    flex: 1,
    overflowY: 'auto',
    padding: '20px',
    display: 'flex', flexDirection: 'column', gap: 14,
  },
  center: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: 120,
  },
  inputBar: {
    padding: '12px 16px',
    borderTop: '1px solid var(--border)',
    display: 'flex', gap: 10, alignItems: 'center',
    background: 'var(--bg-2)',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    padding: '10px 14px',
    background: 'var(--bg-3)',
    border: '1px solid var(--border-strong)',
    borderRadius: 'var(--radius)',
    color: 'var(--text)',
    fontSize: 14, fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.15s',
  },
  sendBtn: {
    width: 38, height: 38,
    borderRadius: 'var(--radius-sm)',
    background: 'var(--accent)',
    border: 'none', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    transition: 'opacity 0.15s',
    flexShrink: 0,
  },
  resolvedBar: {
    padding: '12px 20px',
    borderTop: '1px solid var(--border)',
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: 13, color: 'var(--text-3)',
    background: 'var(--bg-2)',
    flexShrink: 0,
  },
}
