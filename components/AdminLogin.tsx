'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { NETWORK_ERROR_MESSAGE } from '@/lib/messages'

export default function AdminLogin() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function login(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      if (res.ok) return router.refresh()
      const data = await res.json().catch(() => ({}))
      setError(data.error || NETWORK_ERROR_MESSAGE)
    } catch {
      setError(NETWORK_ERROR_MESSAGE)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={login} className="card" style={{ maxWidth: 320 }}>
      <h2>Yönetici girişi</h2>
      <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Şifre" />{' '}
      <button type="submit" disabled={sending}>
        Giriş
      </button>
      {error && (
        <p className="alert err" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
