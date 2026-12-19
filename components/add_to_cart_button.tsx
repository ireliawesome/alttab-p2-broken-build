'use client'

import { useState } from 'react'
import Link from 'next/link'

export default function AddToCartButton({ productId, disabled }: { productId: number; disabled?: boolean }) {
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  async function add() {
    await fetch('/api/cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, quantity: qty }),
    })
    setAdded(true)
  }

  return (
    <div className="add-to-cart">
      <input
        type="number"
        min={1}
        value={qty}
        onChange={(e) => setQty(Number(e.target.value))}
        aria-label="Adet"
        className="qty"
      />
      <button onClick={add} disabled={disabled} className="button-lg">
        Sepete ekle
      </button>
      {added && (
        <span className="added" role="status">
          Sepete eklendi. <Link href="/cart">Sepete git</Link>
        </span>
      )}
    </div>
  )
}
