'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { formatTL } from '@/utils/money'
import ProductImage from '@/components/ProductImage'
import { isLowStock } from '@/lib/stock'

export default function ProductList({ categories }: { categories: string[] }) {
  const [products, setProducts] = useState<any[]>([])
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)

  async function search(text: string, cat: string) {
    setLoading(true)
    const params = new URLSearchParams({ q: text, category: cat })
    const res = await fetch('/api/search?' + params)
    setProducts(await res.json())
    setLoading(false)
  }

  useEffect(() => {
    search('', '')
  }, [])

  function onSearch(e: React.FormEvent) {
    e.preventDefault()
    search(q, category)
  }

  function onCategory(value: string) {
    setCategory(value)
    search(q, value)
  }

  return (
    <div>
      <form className="toolbar" onSubmit={onSearch} role="search">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün ara…" aria-label="Ürün ara" />
        <select value={category} onChange={(e) => onCategory(e.target.value)} aria-label="Kategori">
          <option value="">Tümü</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="submit">Ara</button>
      </form>
      {loading && <p className="muted">Yükleniyor…</p>}
      {!loading && products.length === 0 && <p className="empty">Sonuç bulunamadı.</p>}
      <div className="product-grid">
        {products.map((p) => (
          <Link href={'/products/' + p.id} className="product-card" key={p.id}>
            <ProductImage name={p.name} category={p.category} />
            <div className="product-card-body">
              <span className="eyebrow">{p.category}</span>
              <h3>{p.name}</h3>
              <div className="product-card-foot">
                <span className="price">{formatTL(p.price)}</span>
                {p.stock === 0 ? (
                  <span className="tag tag-muted">Tükendi</span>
                ) : (
                  isLowStock(p.stock) && <span className="tag">Son {p.stock} adet</span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
