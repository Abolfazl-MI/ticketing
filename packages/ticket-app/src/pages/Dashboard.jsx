import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSocket } from '../context/SocketContext'
import { fetchMyTickets, fetchAllTickets } from '../lib/api'
import TicketItem from '../components/TicketItem'
import ChatView from '../components/ChatView'
import NewTicketModal from '../components/NewTicketModal'
import { ConnDot, Spinner } from '../components/UI'

export default function Dashboard() {
  const { user, logout } = useAuth()
  const { connected, tickets, setTickets, activeTicketId, setActiveTicketId } = useSocket()
  const [showModal, setShowModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  const isSupport = user?.role === 'support'
  const activeTicket = tickets.find(t => t._id === activeTicketId) || null

  useEffect(() => {
    const fetcher = isSupport ? fetchAllTickets : fetchMyTickets
    fetcher()
      .then(data => setTickets(Array.isArray(data) ? data : []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false))
  }, [isSupport])

  const filtered = tickets.filter(t => {
    if (filter === 'all') return true
    if (filter === 'open') return ['created', 'assigned', 'inprogress'].includes(t.status)
    if (filter === 'resolved') return ['resolved', 'closed'].includes(t.status)
    return true
  })

  return (
    <div style={s.root}>
      {/* Sidebar */}
      <aside style={s.sidebar}>
        {/* Top bar */}
        <div style={s.sidebarTop}>
          <div style={s.brand}>
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="#6366f1" />
              <path d="M8 14h4l2-5 2 10 2-5h2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={s.brandName}>Support</span>
          </div>
          <div style={s.connStatus}>
            <ConnDot connected={connected} />
          </div>
        </div>

        {/* User info */}
        <div style={s.userRow}>
          <div style={s.userAvatar}>
            {(user?.name || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || user?.email}
            </p>
            <p style={{ fontSize: 11, color: 'var(--text-3)', textTransform: 'capitalize' }}>{user?.role || 'user'}</p>
          </div>
          <button onClick={logout} title="Sign out" style={s.logoutBtn}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
              <path d="M6 3H3a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>

        {/* Filter tabs */}
        <div style={s.filters}>
          {[['all','All'],['open','Open'],['resolved','Done']].map(([val,label]) => (
            <button key={val} onClick={() => setFilter(val)} style={{
              ...s.filterBtn,
              ...(filter === val ? s.filterActive : {}),
            }}>{label}</button>
          ))}
        </div>

        {/* Ticket list */}
        <div style={s.ticketList}>
          {loading ? (
            <div style={s.center}><Spinner /></div>
          ) : filtered.length === 0 ? (
            <div style={s.emptyList}>
              <p>No tickets yet</p>
            </div>
          ) : (
            filtered.map(t => (
              <TicketItem
                key={t._id}
                ticket={t}
                active={t._id === activeTicketId}
                onClick={() => setActiveTicketId(t._id)}
              />
            ))
          )}
        </div>

        {/* New ticket button */}
        {!isSupport && (
          <div style={s.sidebarBottom}>
            <button onClick={() => setShowModal(true)} style={s.newBtn}>
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              New ticket
            </button>
          </div>
        )}
      </aside>

      {/* Main area */}
      <main style={s.main}>
        {activeTicket ? (
          <ChatView ticket={activeTicket} />
        ) : (
          <div style={s.emptyState}>
            <div style={s.emptyIcon}>
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
                <rect width="36" height="36" rx="10" fill="var(--bg-3)"/>
                <path d="M11 14h14M11 19h9" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M24 24l4 4" stroke="var(--text-3)" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="23" cy="23" r="4" stroke="var(--text-3)" strokeWidth="1.5"/>
              </svg>
            </div>
            <p style={s.emptyTitle}>No ticket selected</p>
            <p style={s.emptyDesc}>
              {isSupport ? 'Pick a ticket from the list to start helping' : 'Select a ticket or open a new one'}
            </p>
            {!isSupport && (
              <button onClick={() => setShowModal(true)} style={s.emptyBtn}>
                Open a ticket
              </button>
            )}
          </div>
        )}
      </main>

      {showModal && <NewTicketModal onClose={() => setShowModal(false)} />}
    </div>
  )
}

const s = {
  root: {
    display: 'flex',
    height: '100%',
    background: 'var(--bg)',
  },
  sidebar: {
    width: 260,
    minWidth: 260,
    background: 'var(--bg-2)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  sidebarTop: {
    padding: '14px 14px 10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid var(--border)',
  },
  brand: { display: 'flex', alignItems: 'center', gap: 8 },
  brandName: { fontSize: 15, fontWeight: 600, letterSpacing: '-0.02em' },
  connStatus: { display: 'flex', alignItems: 'center' },
  userRow: {
    padding: '10px 14px',
    display: 'flex', alignItems: 'center', gap: 10,
    borderBottom: '1px solid var(--border)',
  },
  userAvatar: {
    width: 30, height: 30, borderRadius: '50%',
    background: 'var(--accent-subtle)',
    border: '1px solid var(--accent-border)',
    color: 'var(--accent)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 12, fontWeight: 600, flexShrink: 0,
  },
  logoutBtn: {
    background: 'none', border: 'none',
    color: 'var(--text-3)', cursor: 'pointer',
    padding: 4, borderRadius: 4, display: 'flex',
  },
  filters: {
    display: 'flex', gap: 2, padding: '8px 10px',
    borderBottom: '1px solid var(--border)',
  },
  filterBtn: {
    flex: 1, padding: '5px 0',
    background: 'transparent', border: 'none',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-3)', fontSize: 12, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit',
    transition: 'all 0.12s',
  },
  filterActive: {
    background: 'var(--bg-3)',
    color: 'var(--text)',
  },
  ticketList: {
    flex: 1, overflowY: 'auto',
    padding: '6px 8px',
    display: 'flex', flexDirection: 'column', gap: 2,
  },
  center: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 32, color: 'var(--text-3)',
  },
  emptyList: {
    padding: 24, textAlign: 'center',
    fontSize: 13, color: 'var(--text-3)',
  },
  sidebarBottom: {
    padding: 12,
    borderTop: '1px solid var(--border)',
  },
  newBtn: {
    width: '100%', padding: '9px 0',
    background: 'var(--accent)', border: 'none',
    borderRadius: 'var(--radius-sm)',
    color: '#fff', fontSize: 13, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    transition: 'opacity 0.12s',
  },
  main: {
    flex: 1, overflow: 'hidden',
    display: 'flex', flexDirection: 'column',
  },
  emptyState: {
    flex: 1,
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    gap: 10, color: 'var(--text-3)',
  },
  emptyIcon: { marginBottom: 6 },
  emptyTitle: { fontSize: 15, fontWeight: 500, color: 'var(--text-2)' },
  emptyDesc: { fontSize: 13 },
  emptyBtn: {
    marginTop: 8,
    padding: '8px 20px',
    background: 'var(--accent-subtle)',
    border: '1px solid var(--accent-border)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--accent)', fontSize: 13, fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit',
  },
}
