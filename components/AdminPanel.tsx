'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatTL } from '@/utils/money'
import { NETWORK_ERROR_MESSAGE } from '@/lib/messages'

type Product = { id: number; name: string; category: string; price: number; stock: number }

export default function AdminPanel({ products: initial }: { products: Product[] }) {
  const router = useRouter()
  const [products, setProducts] = useState<any[]>(initial)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function send(url: string, method: string, body: object, success: string) {
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json().catch(() => ({}))
      if (res.ok) setMsg({ ok: true, text: success })
      else setMsg({ ok: false, text: data.error || Object.values(data.fieldErrors || {}).join(' ') || NETWORK_ERROR_MESSAGE })
    } catch {
      setMsg({ ok: false, text: NETWORK_ERROR_MESSAGE })
    }
  }

  const saveStock = (p: any) =>
    send('/api/admin/stock', 'POST', { productId: p.id, stock: p.stock }, p.name + ' stoğu güncellendi.')
  const savePrice = (p: any) =>
    send('/api/admin/products', 'PUT', { id: p.id, price: p.price }, p.name + ' fiyatı güncellendi.')

  function setField(id: number, field: string, value: any) {
    setProducts((list) => list.map((p) => (p.id === id ? { ...p, [field]: value } : p)))
  }

  async function logout() {
    await fetch('/api/auth/admin', { method: 'DELETE' })
    router.refresh()
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Ürün / Stok Yönetimi</h1>
        <button className="secondary" onClick={logout}>
          Çıkış yap
        </button>
      </div>
      {msg && (
        <div className={'alert ' + (msg.ok ? 'ok' : 'err')} role={msg.ok ? 'status' : 'alert'}>
          {msg.text}
        </div>
      )}
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Ürün</th>
            <th>Kategori</th>
            <th>Fiyat</th>
            <th>Stok</th>
          </tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>
                <input
                  type="number"
                  step="0.01"
                  value={p.price}
                  onChange={(e) => setField(p.id, 'price', e.target.value)}
                  style={{ width: 100 }}
                />{' '}
                <button className="secondary" onClick={() => savePrice(p)}>
                  Kaydet
                </button>
                <div className="muted">{formatTL(Number(p.price))}</div>
              </td>
              <td>
                <input
                  type="number"
                  value={p.stock}
                  onChange={(e) => setField(p.id, 'stock', e.target.value)}
                  style={{ width: 80 }}
                />{' '}
                <button className="secondary" onClick={() => saveStock(p)}>
                  Kaydet
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
