'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatTL } from '@/utils/money'
import Totals from '@/components/Totals'
import ProductImage from '@/components/ProductImage'

export default function CartPage() {
  const [items, setItems] = useState<any[]>([])
  const [totals, setTotals] = useState<any>(null)
  const [loaded, setLoaded] = useState(false)

  async function load() {
    const res = await fetch('/api/cart', { cache: 'no-store' })
    const data = await res.json()
    setItems(data.items || [])
    setTotals(data.totals)
    setLoaded(true)
  }

  useEffect(() => {
    load()
  }, [])

  async function updateQty(productId: number, quantity: number) {
    await fetch('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity }),
    })
    load()
  }

  async function remove(productId: number) {
    await fetch('/api/cart?productId=' + productId, { method: 'DELETE' })
    load()
  }

  if (!loaded) return <p className="muted">Yükleniyor...</p>
  if (items.length === 0)
    return (
      <div>
        <h1>Sepet</h1>
        <p>
          Sepetiniz boş. <Link href="/">Alışverişe başla</Link>
        </p>
      </div>
    )

  return (
    <div>
      <h1>Sepet</h1>
      <table>
        <thead>
          <tr>
            <th>Ürün</th>
            <th>Birim</th>
            <th>Adet</th>
            <th>Tutar</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.productId}>
              <td>
                <Link href={'/products/' + i.productId} className="cart-item">
                  <ProductImage name={i.product.name} category={i.product.category} />
                  {i.product.name}
                </Link>
              </td>
              <td>{formatTL(i.product.price)}</td>
              <td>
                <input
                  type="number"
                  min={0}
                  value={i.quantity}
                  onChange={(e) => updateQty(i.productId, Number(e.target.value))}
                  style={{ width: 70 }}
                />
              </td>
              <td>{formatTL(i.product.price * i.quantity)}</td>
              <td>
                <button className="secondary" onClick={() => remove(i.productId)}>
                  Sil
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Totals {...totals}>
        <Link href="/checkout">
          <button style={{ width: '100%', marginTop: 10 }}>Siparişi tamamla</button>
        </Link>
      </Totals>
    </div>
  )
}
