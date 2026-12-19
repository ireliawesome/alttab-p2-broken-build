// Müşteriye açık ürün kataloğu: listeleme, kategoriler ve arama.
import prisma from './db'

const text = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export function listProducts() {
  return prisma.product.findMany({ orderBy: { id: 'asc' } })
}

// Mevcut ürünlerin kategorileri; tekrarsız ve Türkçe alfabetik.
export async function listCategories() {
  const rows = await prisma.product.findMany({ select: { category: true }, distinct: ['category'] })
  return rows.map((r) => r.category).sort((a, b) => a.localeCompare(b, 'tr'))
}

// Kullanıcı metni SQL'e eklenmez; Prisma parametreli sorgu üretir.
// SQLite'ta `contains` LIKE'a çevrilir ve % ile _ joker gibi davranır; bu yüzden sonuç düz metin eşleşmesiyle süzülür.
// Boş kategori ("Tümü") filtre uygulamaz.
export async function searchProducts(query: unknown, categoryParam?: unknown) {
  const q = text(query)
  const category = text(categoryParam)
  const where = category ? { category } : {}
  if (!q) return prisma.product.findMany({ where, orderBy: { id: 'asc' } })

  const products = await prisma.product.findMany({
    where: { ...where, OR: [{ name: { contains: q } }, { description: { contains: q } }] },
    orderBy: { name: 'asc' },
  })
  const needle = q.toLowerCase()
  return products.filter((p) => p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle))
}
