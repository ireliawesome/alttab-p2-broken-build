import { beforeEach } from 'vitest'
import prisma from '@/lib/db'
import type { Result } from '@/lib/result'

// Her testten önce tüm tabloları boşaltır.
export function useCleanDatabase() {
  beforeEach(async () => {
    await prisma.orderItem.deleteMany()
    await prisma.order.deleteMany()
    await prisma.customer.deleteMany()
    await prisma.product.deleteMany()
    await prisma.coupon.deleteMany()
  })
}

export function addProduct(fields: { name?: string; price?: number; stock?: number; category?: string } = {}) {
  return prisma.product.create({
    data: { name: 'Test Ürünü', price: 100, stock: 10, category: 'genel', ...fields },
  })
}

export const validCustomer = { name: 'Deneme Kişisi', email: 'deneme@example.com' }

// Başarılı sonucun değerini verir; işlem başarısızsa testi durdurur.
export function unwrap<T>(result: Result<T>): T {
  if (result.ok === false) throw new Error(JSON.stringify(result))
  return (result as { value: T }).value
}
