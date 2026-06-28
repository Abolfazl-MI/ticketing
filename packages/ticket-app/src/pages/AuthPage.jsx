import { useState } from 'react'
import { authApi } from '../lib/api'
import { saveAuth } from '../lib/auth'

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', fname: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      let res
      if (mode === 'login') {
        res = await authApi.login(form.email, form.password)
      } else {
        res = await authApi.register(form.name, form.fname, form.email, form.password)
      }
      const token = res.data.access_token || res.data.token || res.data.accessToken
      saveAuth(token)
      onAuth()
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>⬡</span>
          <span style={styles.logoText}>Support</span>
        </div>

        <h1 style={styles.heading}>
          {mode === 'login' ? 'Welcome back' : 'Create account'}
        </h1>
        <p style={styles.sub}>
          {mode === 'login'
            ? 'Sign in to manage your tickets'
            : 'Start getting help from our team'}
        </p>

        <form onSubmit={submit} style={styles.form}>
          {mode === 'register' && (
            <div style={styles.row}>
              <Field label="First name" value={form.name} onChange={set('name')} placeholder="John" />
              <Field label="Last name" value={form.fname} onChange={set('fname')} placeholder="Doe" />
            </div>
          )}
          <Field label="Email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
          <Field label="Password" type="password" value={form.password} onChange={set('password')} placeholder="••••••••" />

          {error && <p style={styles.error}>{error}</p>}

          <button type="submit" style={styles.btn} disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <p style={styles.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button
            style={styles.link}
            onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError('') }}
          >
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}

function Field({ label, type = 'text', value, onChange, placeholder }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={styles.label}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
        style={styles.input}
        onFocus={e => e.target.style.borderColor = 'var(--accent-border)'}
        onBlur={e => e.target.style.borderColor = 'var(--border-mid)'}
      />
    </div>
  )
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99,102,241,0.12) 0%, transparent 70%)',
  },
  card: {
    width: '100%',
    maxWidth: 400,
    background: 'var(--bg-2)',
    border: '1px solid var(--border-mid)',
    borderRadius: 16,
    padding: '36px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  logo: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 },
  logoIcon: { fontSize: 20, color: 'var(--accent)' },
  logoText: { fontWeight: 600, fontSize: 15, letterSpacing: '-0.3px' },
  heading: { fontSize: 22, fontWeight: 600, letterSpacing: '-0.5px', lineHeight: 1.2 },
  sub: { fontSize: 13, color: 'var(--text-2)', marginTop: -12 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
  label: { fontSize: 12, fontWeight: 500, color: 'var(--text-2)', letterSpacing: '0.3px' },
  input: {
    background: 'var(--bg-3)',
    border: '1px solid var(--border-mid)',
    borderRadius: 'var(--radius)',
    padding: '10px 14px',
    color: 'var(--text)',
    outline: 'none',
    transition: 'border-color 0.15s',
    width: '100%',
  },
  btn: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 'var(--radius)',
    padding: '11px 20px',
    fontWeight: 600,
    fontSize: 14,
    marginTop: 4,
    transition: 'opacity 0.15s',
    opacity: 1,
  },
  error: {
    color: 'var(--red)',
    fontSize: 13,
    background: 'var(--red-dim)',
    border: '1px solid rgba(239,68,68,0.2)',
    borderRadius: 'var(--radius)',
    padding: '8px 12px',
  },
  toggle: { fontSize: 13, color: 'var(--text-2)', textAlign: 'center', marginTop: -4 },
  link: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontWeight: 500,
    cursor: 'pointer',
    padding: 0,
    fontSize: 13,
  },
}
