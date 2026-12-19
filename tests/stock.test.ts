import { describe, it, expect } from 'vitest'
import { isLowStock, lowStockProducts } from '@/lib/stock'

const p = (name: string, stock: number) => ({ name, stock })

describe('düşük stok', () => {
  it('5 dahil, 6 hariç', () => {
    expect(isLowStock(5)).toBe(true)
    expect(isLowStock(6)).toBe(false)
    expect(isLowStock(0)).toBe(true)
  })

  it('yalnızca eşik ve altını listeler, en az stoklu önce', () => {
    const list = [p('Termos', 60), p('Klavye', 4), p('Hub', 2), p('Lamba', 6), p('Sandalye', 0), p('Press', 5)]
    expect(lowStockProducts(list).map((x) => x.name)).toEqual(['Sandalye', 'Hub', 'Klavye', 'Press'])
  })

  it('eşit stokta ada göre sıralar', () => {
    expect(lowStockProducts([p('Çaydanlık', 3), p('Bardak', 3), p('Ütü', 3)]).map((x) => x.name)).toEqual([
      'Bardak',
      'Çaydanlık',
      'Ütü',
    ])
  })

  it('düşük stoklu ürün yoksa boş döner', () => {
    expect(lowStockProducts([p('Termos', 60), p('Lamba', 6)])).toEqual([])
  })

  it('girdi listesini değiştirmez', () => {
    const list = [p('B', 2), p('A', 1)]
    lowStockProducts(list)
    expect(list.map((x) => x.name)).toEqual(['B', 'A'])
  })
})
