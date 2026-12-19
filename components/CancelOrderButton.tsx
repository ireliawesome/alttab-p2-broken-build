'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CANCEL_FAILED_MESSAGE, NETWORK_ERROR_MESSAGE } from '@/lib/messages'

export default function CancelOrderButton({ orderId }: { orderId: number }) {
  const router = useRouter()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function cancel() {
    if (!confirm('Siparişi iptal etmek istediğinize emin misiniz?')) return
    setSending(true)
    setError('')
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) setError(data.error || CANCEL_FAILED_MESSAGE)
      router.refresh()
    } catch {
      setError(NETWORK_ERROR_MESSAGE)
    } finally {
      setSending(false)
    }
  }

  return (
    <div style={{ marginTop: 16, textAlign: 'right' }}>
      {error && (
        <div className="alert err" role="alert">
          {error}
        </div>
      )}
      <button className="danger" onClick={cancel} disabled={sending}>
        {sending ? 'İptal ediliyor...' : 'Siparişi iptal et'}
      </button>
    </div>
  )
}
