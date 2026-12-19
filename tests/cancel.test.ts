import { describe, it, expect } from 'vitest'
import prisma from '@/lib/db'
import { cancelOrder, createOrder, getOrder, listOrders } from '@/lib/orders'
import { addProduct, unwrap, useCleanDatabase, validCustomer } from './helpers'

useCleanDatabase()

async function placeOrder(email = validCustomer.email) {
  const a = await addProduct({ name: 'Kahve', stock: 10 })
  const b = await addProduct({ name: 'Termos', stock: 5 })
  const order = unwrap(
    await createOrder({ ...validCustomer, email }, [
      { productId: a.id, quantity: 3 },
      { productId: b.id, quantity: 2 },
    ]),
  )
  return { order, a, b }
}

const stockOf = async (id: number) => (await prisma.product.findUnique({ where: { id } }))!.stock

describe('cancelOrder', () => {
  it('hazırlanan siparişi iptal eder ve her ürünü stoğa geri ekler', async () => {
    const { order, a, b } = await placeOrder()
    expect(await stockOf(a.id)).toBe(7)

    expect(await cancelOrder(order.id, order.customerId)).toEqual({ ok: true, value: { id: order.id, status: 'CANCELLED' } })
    expect(await stockOf(a.id)).toBe(10)
    expect(await stockOf(b.id)).toBe(5)
    expect((await prisma.order.findUnique({ where: { id: order.id } }))!.status).toBe('CANCELLED')
  })

  it('aynı sipariş iki kez iptal edilemez, stok iki kez artmaz', async () => {
    const { order, a } = await placeOrder()
    unwrap(await cancelOrder(order.id, order.customerId))
    expect(await cancelOrder(order.id, order.customerId)).toEqual({
      ok: false,
      reason: 'conflict',
      error: 'Bu sipariş zaten iptal edilmiş.',
    })
    expect(await stockOf(a.id)).toBe(10)
  })

  it('eşzamanlı iki iptalde stok yalnızca bir kez artar', async () => {
    const { order, a } = await placeOrder()
    const results = await Promise.all([cancelOrder(order.id, order.customerId), cancelOrder(order.id, order.customerId)])
    expect(results.filter((r) => r.ok)).toHaveLength(1)
    expect(await stockOf(a.id)).toBe(10)
  })

  it('kargodaki sipariş iptal edilemez', async () => {
    const { order, a } = await placeOrder()
    await prisma.order.update({ where: { id: order.id }, data: { status: 'SHIPPED' } })
    expect(await cancelOrder(order.id, order.customerId)).toEqual({
      ok: false,
      reason: 'conflict',
      error: 'Kargoya verilmiş sipariş iptal edilemez.',
    })
    expect(await stockOf(a.id)).toBe(7)
  })

  it('başkasının siparişi bulunamadı sayılır ve değişmez', async () => {
    const { order, a } = await placeOrder()
    const other = await prisma.customer.create({ data: { email: 'baska@example.com' } })
    expect(await cancelOrder(order.id, other.id)).toEqual({ ok: false, reason: 'not_found', error: 'Sipariş bulunamadı.' })
    expect(await cancelOrder(order.id, null)).toMatchObject({ ok: false, reason: 'not_found' })
    expect(await stockOf(a.id)).toBe(7)
    expect((await prisma.order.findUnique({ where: { id: order.id } }))!.status).toBe('PENDING')
  })

  it('olmayan sipariş için bulunamadı döner', async () => {
    expect(await cancelOrder(999, 1)).toMatchObject({ ok: false, reason: 'not_found' })
  })
})

describe('sipariş görünürlüğü', () => {
  it('müşteri yalnızca kendi siparişlerini görür', async () => {
    const { order } = await placeOrder()
    const other = await prisma.customer.create({ data: { email: 'baska@example.com' } })

    expect((await listOrders(order.customerId)).map((o) => o.id)).toEqual([order.id])
    expect(await listOrders(other.id)).toEqual([])
    expect(await listOrders(null)).toEqual([])
    expect(await getOrder(order.id, order.customerId)).not.toBeNull()
    expect(await getOrder(order.id, other.id)).toBeNull()
    expect(await getOrder(order.id, null)).toBeNull()
  })
})
