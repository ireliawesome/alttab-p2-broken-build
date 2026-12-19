// Müşteriye açık ürün kataloğu: listeleme ve arama.
import prisma from './db'

export function listProducts() {
  return prisma.product.findMany({ orderBy: { id: 'asc' } })
}

// Kullanıcı metni SQL'e eklenmez; Prisma parametreli sorgu üretir.
// SQLite'ta `contains` LIKE'a çevrilir ve % ile _ joker gibi davranır; bu yüzden sonuç düz metin eşleşmesiyle süzülür.
export async function searchProducts(query: unknown) {
  const q = typeof query === 'string' ? query.trim() : ''
  if (!q) return listProducts()
  const products = await prisma.product.findMany({
    where: { OR: [{ name: { contains: q } }, { description: { contains: q } }] },
    orderBy: { name: 'asc' },
  })
  const needle = q.toLowerCase()
  return products.filter((p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle))
}
