'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatTL } from '@/utils/money'
import { formatOrderNo } from '@/utils/order_utils'
import { ORDER_FAILED_MESSAGE } from '@/lib/messages'

type Errors = { error?: string; fieldErrors?: Record<string, string> }

export default function CheckoutPage() {
  const [items, setItems] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [backToCart, setBackToCart] = useState(false)
  const [orderId, setOrderId] = useState<number | null>(null)

  useEffect(() => {
    fetch('/api/cart', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || [])
        setTotal(d.totals?.total || 0)
      })
  }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setSending(true)
    setErrors({})
    setBackToCart(false)
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && typeof data.id === 'number') {
        setOrderId(data.id)
        return
      }
      setErrors({ error: data.error, fieldErrors: data.fieldErrors })
      setBackToCart(res.status === 409)
      if (!data.error && !data.fieldErrors) setErrors({ error: ORDER_FAILED_MESSAGE })
    } catch {
      setErrors({ error: 'Sunucuya ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.' })
    } finally {
      setSending(false)
    }
  }

  if (orderId !== null) {
    return (
      <div className="alert ok">
        <strong>Siparişiniz alındı.</strong> Sipariş numaranız: <strong>{formatOrderNo(orderId)}</strong>
        <p>
          <Link href={'/orders/' + orderId}>Siparişi görüntüle</Link>
        </p>
      </div>
    )
  }

  const fe = errors.fieldErrors || {}

  return (
    <div>
      <h1>Sipariş Oluştur</h1>
      <p>
        {items.length} kalem ürün — Ödenecek tutar: <strong>{formatTL(total)}</strong>
      </p>
      {errors.error && (
        <div className="alert err" role="alert">
          {errors.error}
          {backToCart && (
            <>
              {' '}
              <Link href="/cart">Sepete dön</Link>
            </>
          )}
        </div>
      )}
      <form onSubmit={submit} noValidate className="card" style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
        <label>
          Ad Soyad
          <br />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={!!fe.name}
            style={{ width: '100%' }}
          />
          {fe.name && <span className="field-error">{fe.name}</span>}
        </label>
        <label>
          E-posta
          <br />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={!!fe.email}
            style={{ width: '100%' }}
          />
          {fe.email && <span className="field-error">{fe.email}</span>}
        </label>
        <button type="submit" disabled={sending}>
          {sending ? 'Gönderiliyor...' : 'Siparişi onayla'}
        </button>
      </form>
    </div>
  )
}
