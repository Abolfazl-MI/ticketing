const config = {
  created:    { label: 'Open',        bg: 'var(--accent-dim)',  color: '#818cf8', border: 'var(--accent-border)' },
  assigned:   { label: 'Assigned',    bg: 'var(--amber-dim)',   color: 'var(--amber)', border: 'rgba(245,158,11,0.35)' },
  inprogress: { label: 'In progress', bg: 'var(--accent-dim)',  color: '#a78bfa', border: 'rgba(167,139,250,0.35)' },
  resolved:   { label: 'Resolved',    bg: 'var(--green-dim)',   color: 'var(--green)', border: 'rgba(34,197,94,0.3)' },
  closed:     { label: 'Closed',      bg: 'rgba(255,255,255,0.04)', color: 'var(--text-3)', border: 'var(--border)' },
}

export default function StatusBadge({ status, size = 'sm' }) {
  const c = config[status] || config.created
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      fontSize: size === 'sm' ? 11 : 12,
      fontWeight: 500,
      padding: size === 'sm' ? '2px 8px' : '4px 10px',
      borderRadius: 20,
      background: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      letterSpacing: '0.2px',
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: c.color, flexShrink: 0 }} />
      {c.label}
    </span>
  )
}
