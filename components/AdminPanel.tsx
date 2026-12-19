'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { formatTL } from '@/utils/money'
import { NETWORK_ERROR_MESSAGE } from '@/lib/messages'
import { LOW_STOCK_THRESHOLD } from '@/lib/config'
import { isLowStock, lowStockProducts } from '@/lib/stock'

type Product = { id: number; name: string; category: string; price: number; stock: number }
type Draft = { price: string; stock: string }

export default function AdminPanel({ products: initial }: { products: Product[] }) {
  const router = useRouter()
  // products: kaydedilmiş değerler (uyarı bandı bunlardan hesaplanır); drafts: formdaki değerler.
  const [products, setProducts] = useState<Product[]>(initial)
  const [drafts, setDrafts] = useState<Record<number, Draft>>(() =>
    Object.fromEntries(initial.map((p) => [p.id, { price: String(p.price), stock: String(p.stock) }])),
  )
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function send(url: string, method: string, body: object, success: string) {
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        setProducts((list) => list.map((p) => (p.id === data.id ? data : p)))
        setMsg({ ok: true, text: success })
      } else {
        setMsg({ ok: false, text: data.error || Object.values(data.fieldErrors || {}).join(' ') || NETWORK_ERROR_MESSAGE })
      }
    } catch {
      setMsg({ ok: false, text: NETWORK_ERROR_MESSAGE })
    }
  }

  const saveStock = (p: Product) =>
    send('/api/admin/stock', 'POST', { productId: p.id, stock: drafts[p.id].stock }, p.name + ' stoğu güncellendi.')
  const savePrice = (p: Product) =>
    send('/api/admin/products', 'PUT', { id: p.id, price: drafts[p.id].price }, p.name + ' fiyatı güncellendi.')

  function setDraft(id: number, field: keyof Draft, value: string) {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [field]: value } }))
  }

  async function logout() {
    await fetch('/api/auth/admin', { method: 'DELETE' })
    router.refresh()
  }

  const lowStock = lowStockProducts(products)

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Ürün / Stok Yönetimi</h1>
        <button className="secondary" onClick={logout}>
          Çıkış yap
        </button>
      </div>
      {lowStock.length > 0 && (
        <div className="alert warn" role="status">
          <strong>Düşük stok ({LOW_STOCK_THRESHOLD} adet ve altı):</strong>
          <ul>
            {lowStock.map((p) => (
              <li key={p.id}>
                {p.name} — {p.stock === 0 ? 'stokta yok' : p.stock + ' adet'}
              </li>
            ))}
          </ul>
        </div>
      )}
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
            <tr key={p.id} className={isLowStock(p.stock) ? 'low-stock' : undefined}>
              <td>{p.id}</td>
              <td>
                {p.name}
                {isLowStock(p.stock) && <span className="badge">Düşük stok</span>}
              </td>
              <td>{p.category}</td>
              <td>
                <input
                  type="number"
                  step="0.01"
                  value={drafts[p.id].price}
                  onChange={(e) => setDraft(p.id, 'price', e.target.value)}
                  style={{ width: 100 }}
                />{' '}
                <button className="secondary" onClick={() => savePrice(p)}>
                  Kaydet
                </button>
                <div className="muted">{formatTL(p.price)}</div>
              </td>
              <td>
                <input
                  type="number"
                  value={drafts[p.id].stock}
                  onChange={(e) => setDraft(p.id, 'stock', e.target.value)}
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
