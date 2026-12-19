import { describe, it, expect } from 'vitest'
import { calculateTotal, applyCoupon } from '@/lib/pricing'

describe('calculateTotal', () => {
  it('ara toplamı ve %20 KDV yi hesaplar', () => {
    const t = calculateTotal([
      { unitPrice: 100, quantity: 2 },
      { unitPrice: 50, quantity: 1 },
    ])
    expect(t).toEqual({ subtotal: 250, volumeDiscount: 0, couponDiscount: 0, discount: 0, tax: 50, total: 300 })
  })

  it('1000 TL lik siparişte hacim indirimi uygulanmaz', () => {
    const t = calculateTotal([{ unitPrice: 1000, quantity: 1 }])
    expect(t.discount).toBe(0)
    expect(t.total).toBe(1200)
  })

  it('1000 TL üzeri siparişte %10 indirim KDV den önce uygulanır', () => {
    const t = calculateTotal([{ unitPrice: 1500, quantity: 1 }])
    expect(t.volumeDiscount).toBe(150)
    expect(t.tax).toBe(270)
    expect(t.total).toBe(1620)
  })

  it('kupon yüzdesi hacim indiriminden sonraki tutara uygulanır', () => {
    const t = calculateTotal([{ unitPrice: 2000, quantity: 1 }], 10)
    expect(t.volumeDiscount).toBe(200)
    expect(t.couponDiscount).toBe(180)
    expect(t.discount).toBe(380)
    expect(t.tax).toBe(324)
    expect(t.total).toBe(1944)
  })

  it('kuruşlu fiyatları iki haneye yuvarlar', () => {
    const t = calculateTotal([{ unitPrice: 333.33, quantity: 3 }])
    expect(t.subtotal).toBe(999.99)
    expect(t.tax).toBe(200)
    expect(t.total).toBe(1199.99)
  })

  it('boş sepet sıfır döner', () => {
    expect(calculateTotal([]).total).toBe(0)
  })
})

describe('applyCoupon', () => {
  it('geçersiz yüzdelerde indirim yapmaz', () => {
    expect(applyCoupon(100, 0)).toBe(0)
    expect(applyCoupon(100, 101)).toBe(0)
    expect(applyCoupon(100, 25)).toBe(25)
  })
})
