import { useState, useEffect, useRef } from 'react'

export default function NewTicketModal({ onClose, onCreate }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const inputRef = useRef(null)

  useEffect(() => { inputRef.current?.focus() }, [])

  async function submit(e) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await onCreate({ title: title.trim(), description: description.trim() })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={s.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={s.modal}>
        <div style={s.header}>
          <h2 style={s.heading}>New ticket</h2>
          <button style={s.close} onClick={onClose}>✕</button>
        </div>

        <form onSubmit={submit} style={s.form}>
          <div style={s.field}>
            <label style={s.label}>Title</label>
            <input
              ref={inputRef}
              style={s.input}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Brief summary of the issue"
              required
              onFocus={e => e.target.style.borderColor = 'var(--accent-border)'}
              onBlur={e => e.target.style.borderColor = 'var(--border-mid)'}
            />
          </div>
          <div style={s.field}>
            <label style={s.label}>Description</label>
            <textarea
              style={{ ...s.input, height: 100, resize: 'none', lineHeight: 1.6 }}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Describe the issue in detail…"
              onFocus={e => e.target.style.borderColor = 'var(--accent-border)'}
              onBlur={e => e.target.style.borderColor = 'var(--border-mid)'}
            />
          </div>
          <div style={s.actions}>
            <button type="button" style={s.btnGhost} onClick={onClose}>Cancel</button>
            <button type="submit" style={s.btnPrimary} disabled={loading || !title.trim()}>
              {loading ? 'Creating…' : 'Create ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const s = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 100, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg-2)', border: '1px solid var(--border-mid)',
    borderRadius: 16, padding: '28px 28px 24px', width: 440, maxWidth: '90vw',
    display: 'flex', flexDirection: 'column', gap: 20,
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  heading: { fontSize: 16, fontWeight: 600, letterSpacing: '-0.3px' },
  close: {
    background: 'none', border: 'none', color: 'var(--text-3)',
    fontSize: 16, cursor: 'pointer', padding: '2px 6px', borderRadius: 6,
  },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: 12, fontWeight: 500, color: 'var(--text-2)', letterSpacing: '0.3px' },
  input: {
    background: 'var(--bg-3)', border: '1px solid var(--border-mid)',
    borderRadius: 'var(--radius)', padding: '10px 14px', color: 'var(--text)',
    outline: 'none', width: '100%', transition: 'border-color 0.15s', fontFamily: 'inherit',
  },
  actions: { display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 },
  btnGhost: {
    background: 'none', border: '1px solid var(--border-mid)',
    borderRadius: 'var(--radius)', padding: '9px 18px',
    color: 'var(--text-2)', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
  },
  btnPrimary: {
    background: 'var(--accent)', border: 'none',
    borderRadius: 'var(--radius)', padding: '9px 20px',
    color: '#fff', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13,
  },
}
