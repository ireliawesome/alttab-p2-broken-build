import { describe, it, expect, vi } from 'vitest'
import prisma from '@/lib/db'
import { createOrder } from '@/lib/orders'
import { addProduct, unwrap, useCleanDatabase, validCustomer } from './helpers'

useCleanDatabase()

describe('createOrder', () => {
  it('siparişi kaydeder, stoğu düşer ve tutarı pricing ile hesaplar', async () => {
    const p = await addProduct({ price: 1500, stock: 3 })
    const order = unwrap(await createOrder(validCustomer, [{ productId: p.id, quantity: 2 }]))

    expect(order.total).toBe(3240)
    expect((await prisma.product.findUnique({ where: { id: p.id } }))!.stock).toBe(1)
    const saved = await prisma.order.findUnique({ where: { id: order.id }, include: { items: true } })
    expect(saved).toMatchObject({ subtotal: 3000, discount: 300, tax: 540, total: 3240, status: 'PENDING' })
    expect(saved!.items).toMatchObject([{ productId: p.id, quantity: 2, unitPrice: 1500 }])
  })

  it('aynı e-postayla gelen müşteriyi tekrar oluşturmaz', async () => {
    const p = await addProduct()
    const a = unwrap(await createOrder(validCustomer, [{ productId: p.id, quantity: 1 }]))
    const b = unwrap(await createOrder({ ...validCustomer, email: 'DENEME@example.com' }, [{ productId: p.id, quantity: 1 }]))
    expect(a.customerId).toBe(b.customerId)
  })

  it('alan hatalarını döner ve sipariş oluşturmaz', async () => {
    const p = await addProduct()
    const r = await createOrder({ name: '', email: 'gecersiz' }, [{ productId: p.id, quantity: 1 }])
    expect(r).toEqual({
      ok: false,
      reason: 'invalid',
      fieldErrors: { name: 'Ad soyad zorunludur.', email: 'Geçerli bir e-posta adresi girin.' },
    })
    expect(await prisma.order.count()).toBe(0)
  })

  it('boş sepette hata döner', async () => {
    expect(await createOrder(validCustomer, [])).toEqual({ ok: false, reason: 'invalid', error: 'Sepetiniz boş.' })
  })

  it('yetersiz stokta ürün adını yazar, hiçbir stok düşmez', async () => {
    const a = await addProduct({ name: 'Kahve', stock: 5 })
    const b = await addProduct({ name: 'Mekanik Klavye', stock: 4 })
    const r = await createOrder(validCustomer, [
      { productId: a.id, quantity: 1 },
      { productId: b.id, quantity: 5 },
    ])
    expect(r).toEqual({
      ok: false,
      reason: 'conflict',
      error: 'Yetersiz stok: "Mekanik Klavye" için en fazla 4 adet sipariş verebilirsiniz.',
    })
    expect((await prisma.product.findUnique({ where: { id: a.id } }))!.stock).toBe(5)
    expect(await prisma.order.count()).toBe(0)
  })

  it('stokta kalmayan ürün için ayrı mesaj verir', async () => {
    const p = await addProduct({ name: 'Kamp Sandalyesi', stock: 0 })
    const r = await createOrder(validCustomer, [{ productId: p.id, quantity: 1 }])
    expect(r).toMatchObject({ ok: false, error: 'Yetersiz stok: "Kamp Sandalyesi" stokta kalmadı.' })
  })

  it('satıştan kalkmış ürün için hata döner', async () => {
    const r = await createOrder(validCustomer, [{ productId: 999, quantity: 1 }])
    expect(r).toEqual({
      ok: false,
      reason: 'conflict',
      error: 'Sepetinizdeki bir ürün artık satışta değil. Lütfen sepetinizi kontrol edin.',
    })
  })

  it('eşzamanlı siparişlerde stok eksiye düşmez', async () => {
    const p = await addProduct({ stock: 1 })
    const results = await Promise.all([
      createOrder(validCustomer, [{ productId: p.id, quantity: 1 }]),
      createOrder({ ...validCustomer, email: 'ikinci@example.com' }, [{ productId: p.id, quantity: 1 }]),
    ])
    expect(results.filter((r) => r.ok)).toHaveLength(1)
    expect((await prisma.product.findUnique({ where: { id: p.id } }))!.stock).toBe(0)
    expect(await prisma.order.count()).toBe(1)
  })

  it('beklenmeyen hatada başarı dönmez', async () => {
    const p = await addProduct()
    const spy = vi.spyOn(prisma, '$transaction').mockRejectedValueOnce(new Error('disk dolu'))
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    const r = await createOrder(validCustomer, [{ productId: p.id, quantity: 1 }])
    expect(r).toEqual({ ok: false, reason: 'error', error: 'Sipariş oluşturulamadı. Lütfen tekrar deneyin.' })
    spy.mockRestore()
    err.mockRestore()
  })
})
