import { describe, it, expect } from 'vitest'
import prisma from '@/lib/db'
import { createProduct, updateProduct, updateStock } from '@/lib/products'
import { addProduct, unwrap, useCleanDatabase } from './helpers'

useCleanDatabase()

describe('createProduct', () => {
  it('ürünü kaydeder; kategori boşsa genel olur', async () => {
    const p = unwrap(await createProduct({ name: '  Kupa ', price: '49.999', stock: '3', category: '' }))
    expect(p).toMatchObject({ name: 'Kupa', price: 50, stock: 3, category: 'genel', description: '' })
  })

  it('ad, fiyat ve stok hatalarını alan alan döner', async () => {
    expect(await createProduct({ name: ' ', price: 0, stock: -1 })).toEqual({
      ok: false,
      reason: 'invalid',
      fieldErrors: {
        name: 'Ürün adı zorunludur.',
        price: "Fiyat 0'dan büyük olmalıdır.",
        stock: 'Stok 0 veya daha büyük bir tam sayı olmalıdır.',
      },
    })
    expect(await prisma.product.count()).toBe(0)
  })
})

describe('updateProduct', () => {
  it('yalnızca gönderilen alanları günceller', async () => {
    const p = await addProduct({ name: 'Termos', price: 80, category: 'outdoor' })
    const updated = unwrap(await updateProduct({ id: p.id, price: '95.5' }))
    expect(updated).toMatchObject({ name: 'Termos', price: 95.5, category: 'outdoor', stock: 10 })
  })

  it('stok bu uç noktadan değiştirilemez', async () => {
    const p = await addProduct({ stock: 10 })
    unwrap(await updateProduct({ id: p.id, stock: 999 }))
    expect((await prisma.product.findUnique({ where: { id: p.id } }))!.stock).toBe(10)
  })

  it('geçersiz fiyatı reddeder ve ürünü değiştirmez', async () => {
    const p = await addProduct({ price: 80 })
    for (const price of [0, -5, 'abc', '', null]) {
      expect(await updateProduct({ id: p.id, price })).toEqual({
        ok: false,
        reason: 'invalid',
        fieldErrors: { price: "Fiyat 0'dan büyük olmalıdır." },
      })
    }
    expect((await prisma.product.findUnique({ where: { id: p.id } }))!.price).toBe(80)
  })

  it('olmayan ürün için bulunamadı döner', async () => {
    for (const id of [999, 'abc', undefined]) {
      expect(await updateProduct({ id, price: 10 })).toEqual({ ok: false, reason: 'not_found', error: 'Ürün bulunamadı.' })
    }
  })
})

describe('updateStock', () => {
  it('stoğu günceller; 0 kabul edilir', async () => {
    const p = await addProduct({ stock: 10 })
    expect(unwrap(await updateStock({ productId: p.id, stock: '0' })).stock).toBe(0)
  })

  it('negatif, kesirli ve sayı olmayan stoğu reddeder', async () => {
    const p = await addProduct({ stock: 10 })
    for (const stock of [-1, 1.5, '1.5', 'abc', '', undefined]) {
      expect(await updateStock({ productId: p.id, stock })).toEqual({
        ok: false,
        reason: 'invalid',
        fieldErrors: { stock: 'Stok 0 veya daha büyük bir tam sayı olmalıdır.' },
      })
    }
    expect((await prisma.product.findUnique({ where: { id: p.id } }))!.stock).toBe(10)
  })

  it('olmayan ürün için bulunamadı döner', async () => {
    expect(await updateStock({ productId: 999, stock: 5 })).toMatchObject({ ok: false, reason: 'not_found' })
  })
})
