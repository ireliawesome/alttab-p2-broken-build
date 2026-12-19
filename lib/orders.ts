// Sipariş iş kuralları: oluşturma, listeleme ve iptal.
import prisma from './db'
import { calculateTotal } from './pricing'
import { ok, fail, Result } from './result'
import { validateCheckout } from './validation'
import { CANCEL_FAILED_MESSAGE, ORDER_FAILED_MESSAGE } from './messages'
import type { CartLine } from '@/utils/cart_cookie'

export const EMPTY_CART_MESSAGE = 'Sepetiniz boş.'
export const PRODUCT_GONE_MESSAGE = 'Sepetinizdeki bir ürün artık satışta değil. Lütfen sepetinizi kontrol edin.'

export const outOfStockMessage = (name: string, stock: number) =>
  stock > 0
    ? `Yetersiz stok: "${name}" için en fazla ${stock} adet sipariş verebilirsiniz.`
    : `Yetersiz stok: "${name}" stokta kalmadı.`

class StockError extends Error {}

export type CreatedOrder = { id: number; customerId: number; total: number }

export async function createOrder(body: any, cart: CartLine[]): Promise<Result<CreatedOrder>> {
  const { value: input, fieldErrors } = validateCheckout(body)
  if (fieldErrors) return { ok: false, reason: 'invalid', fieldErrors }
  if (!cart.length) return fail('invalid', EMPTY_CART_MESSAGE)

  const products = await prisma.product.findMany({ where: { id: { in: cart.map((c) => c.productId) } } })
  const lines = []
  for (const c of cart) {
    const product = products.find((p) => p.id === c.productId)
    if (!product) return fail('conflict', PRODUCT_GONE_MESSAGE)
    if (product.stock < c.quantity) return fail('conflict', outOfStockMessage(product.name, product.stock))
    lines.push({ product, quantity: c.quantity })
  }

  const totals = calculateTotal(lines.map((l) => ({ unitPrice: l.product.price, quantity: l.quantity })))

  try {
    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { email: input.email },
        update: {},
        create: { email: input.email, full_name: input.name },
      })

      for (const l of lines) {
        const updated = await tx.product.updateMany({
          where: { id: l.product.id, stock: { gte: l.quantity } },
          data: { stock: { decrement: l.quantity } },
        })
        if (updated.count === 0) {
          const current = await tx.product.findUnique({ where: { id: l.product.id } })
          throw new StockError(outOfStockMessage(l.product.name, current?.stock ?? 0))
        }
      }

      return tx.order.create({
        data: {
          customerId: customer.id,
          status: 'PENDING',
          subtotal: totals.subtotal,
          discount: totals.discount,
          tax: totals.tax,
          total: totals.total,
          items: {
            create: lines.map((l) => ({ productId: l.product.id, quantity: l.quantity, unitPrice: l.product.price })),
          },
        },
      })
    })
    return ok({ id: order.id, customerId: order.customerId, total: order.total })
  } catch (err) {
    if (err instanceof StockError) return fail('conflict', err.message)
    console.error('order error', err)
    return fail('error', ORDER_FAILED_MESSAGE)
  }
}

export const ORDER_NOT_FOUND_MESSAGE = 'Sipariş bulunamadı.'
export const ORDER_SHIPPED_MESSAGE = 'Kargoya verilmiş sipariş iptal edilemez.'
export const ORDER_ALREADY_CANCELLED_MESSAGE = 'Bu sipariş zaten iptal edilmiş.'
export const ORDER_NOT_CANCELLABLE_MESSAGE = 'Bu sipariş iptal edilemez.'

// Müşterinin siparişleri; oturum yoksa boş liste.
export async function listOrders(customerId: number | null) {
  if (!customerId) return []
  return prisma.order.findMany({ where: { customerId }, include: { items: true }, orderBy: { createdAt: 'desc' } })
}

// Siparişi yalnızca sahibine gösterir; başkasının siparişi "yok" sayılır.
export async function getOrder(orderId: number, customerId: number | null) {
  if (!customerId || !Number.isInteger(orderId)) return null
  return prisma.order.findFirst({
    where: { id: orderId, customerId },
    include: { items: { include: { product: true } }, customer: true },
  })
}

export const canCancel = (status: string) => status === 'PENDING'

function cancelError(status: string) {
  if (status === 'SHIPPED') return ORDER_SHIPPED_MESSAGE
  if (status === 'CANCELLED') return ORDER_ALREADY_CANCELLED_MESSAGE
  return ORDER_NOT_CANCELLABLE_MESSAGE
}

class CancelConflict extends Error {}

export async function cancelOrder(orderId: number, customerId: number | null): Promise<Result<{ id: number; status: string }>> {
  const order = await getOrder(orderId, customerId)
  if (!order) return fail('not_found', ORDER_NOT_FOUND_MESSAGE)
  if (!canCancel(order.status)) return fail('conflict', cancelError(order.status))

  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: { id: order.id, status: 'PENDING' },
        data: { status: 'CANCELLED' },
      })
      if (updated.count === 0) {
        const current = await tx.order.findUnique({ where: { id: order.id } })
        throw new CancelConflict(cancelError(current?.status ?? ''))
      }
      for (const item of order.items) {
        await tx.product.update({ where: { id: item.productId }, data: { stock: { increment: item.quantity } } })
      }
    })
  } catch (err) {
    if (err instanceof CancelConflict) return fail('conflict', err.message)
    console.error('cancel error', err)
    return fail('error', CANCEL_FAILED_MESSAGE)
  }
  return ok({ id: order.id, status: 'CANCELLED' })
}
