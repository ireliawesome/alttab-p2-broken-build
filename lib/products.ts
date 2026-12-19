// Ürün yönetimi iş kuralları (yönetici): listeleme, ekleme, fiyat ve stok güncelleme.
import prisma from './db'
import { fail, ok, Result } from './result'
import { validateProduct, validateStock } from './validation'

export const PRODUCT_NOT_FOUND_MESSAGE = 'Ürün bulunamadı.'

type Product = Awaited<ReturnType<typeof prisma.product.create>>

export function listAllProducts() {
  return prisma.product.findMany({ orderBy: { id: 'asc' } })
}

export async function createProduct(body: any): Promise<Result<Product>> {
  const { value, fieldErrors } = validateProduct(body, 'create')
  if (fieldErrors) return { ok: false, reason: 'invalid', fieldErrors }
  return ok(await prisma.product.create({ data: value as Required<typeof value> }))
}

async function update(id: unknown, data: object): Promise<Result<Product>> {
  const productId = Number(id)
  if (!Number.isInteger(productId) || productId <= 0) return fail('not_found', PRODUCT_NOT_FOUND_MESSAGE)
  if (Object.keys(data).length > 0) await prisma.product.updateMany({ where: { id: productId }, data })
  const product = await prisma.product.findUnique({ where: { id: productId } })
  return product ? ok(product) : fail('not_found', PRODUCT_NOT_FOUND_MESSAGE)
}

export async function updateProduct(body: any): Promise<Result<Product>> {
  const { stock, ...rest } = body || {}
  const { value, fieldErrors } = validateProduct(rest, 'update')
  if (fieldErrors) return { ok: false, reason: 'invalid', fieldErrors }
  return update(body?.id, value)
}

export async function updateStock(body: any): Promise<Result<Product>> {
  const { value, error } = validateStock(body?.stock)
  if (error) return { ok: false, reason: 'invalid', fieldErrors: { stock: error } }
  return update(body?.productId, { stock: value })
}
