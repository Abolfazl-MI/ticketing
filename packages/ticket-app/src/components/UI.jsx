const STATUS_MAP = {
  created:    { label: 'Open',        color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
  assigned:   { label: 'Assigned',    color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
  inprogress: { label: 'In progress', color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
  resolved:   { label: 'Resolved',    color: '#22c55e', bg: 'rgba(34,197,94,0.12)' },
  closed:     { label: 'Closed',      color: '#606060', bg: 'rgba(255,255,255,0.06)' },
}

export function StatusBadge({ status }) {
  const s = STATUS_MAP[status] || STATUS_MAP.created
  return (
    <span style={{
      fontSize: 11,
      fontWeight: 500,
      padding: '3px 8px',
      borderRadius: 20,
      color: s.color,
      background: s.bg,
      letterSpacing: '0.02em',
      whiteSpace: 'nowrap',
    }}>
      {s.label}
    </span>
  )
}

export function Avatar({ name = '?', size = 32, color = '#6366f1' }) {
  const initials = name.trim().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: color + '22',
      border: `1px solid ${color}44`,
      color,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: size * 0.38,
      fontWeight: 600,
      flexShrink: 0,
      letterSpacing: '-0.02em',
    }}>
      {initials}
    </div>
  )
}

export function Spinner({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={{ animation: 'spin 0.7s linear infinite' }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeOpacity="0.2" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function ConnDot({ connected }) {
  return (
    <span style={{
      display: 'inline-block',
      width: 6,
      height: 6,
      borderRadius: '50%',
      background: connected ? '#22c55e' : '#ef4444',
      boxShadow: connected ? '0 0 0 2px rgba(34,197,94,0.25)' : 'none',
      flexShrink: 0,
    }} />
  )
}

export function timeAgo(date) {
  if (!date) return ''
  const s = Math.floor((Date.now() - new Date(date)) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return new Date(date).toLocaleDateString()
}
