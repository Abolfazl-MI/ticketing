import { StatusBadge, timeAgo } from './UI'

export default function TicketItem({ ticket, active, onClick }) {
  const lastActivity = ticket.updatedAt || ticket.createdAt

  return (
    <div onClick={onClick} style={{
      padding: '12px 14px',
      borderRadius: 'var(--radius)',
      cursor: 'pointer',
      background: active ? 'var(--bg-3)' : 'transparent',
      border: `1px solid ${active ? 'var(--border-strong)' : 'transparent'}`,
      transition: 'all 0.12s',
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
    }}
    onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'var(--bg-3)' }}
    onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <p style={{
          fontSize: 13,
          fontWeight: 500,
          color: active ? 'var(--text)' : 'var(--text)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          flex: 1,
        }}>
          {ticket.title}
        </p>
        <span style={{ fontSize: 11, color: 'var(--text-3)', whiteSpace: 'nowrap', marginTop: 1 }}>
          {timeAgo(lastActivity)}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <StatusBadge status={ticket.status} />
        {ticket.assignedTo && (
          <span style={{ fontSize: 11, color: 'var(--text-3)' }}>
            · assigned
          </span>
        )}
      </div>
    </div>
  )
}
