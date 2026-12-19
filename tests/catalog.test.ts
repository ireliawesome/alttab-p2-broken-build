import { describe, it, expect } from 'vitest'
import prisma from '@/lib/db'
import { listCategories, searchProducts } from '@/lib/catalog'
import { addProduct, useCleanDatabase } from './helpers'

useCleanDatabase()

async function seed() {
  await addProduct({ name: 'Termos 500ml', category: 'outdoor' })
  await addProduct({ name: 'French Press', category: 'mutfak' })
  await prisma.product.create({ data: { name: 'Kahve Çekirdeği', description: 'Orta kavrum', price: 300, category: 'mutfak' } })
  await addProduct({ name: '%100 Pamuk Havlu', category: 'ev' })
  await addProduct({ name: 'USB_C Kablo', category: 'elektronik' })
  await prisma.customer.create({ data: { email: 'gizli@example.com', full_name: 'Gizli Müşteri' } })
}

const names = async (q: unknown) => (await searchProducts(q)).map((p) => p.name)
const namesIn = async (q: unknown, category: unknown) => (await searchProducts(q, category)).map((p) => p.name)

describe('searchProducts', () => {
  it('ad ve açıklamada arar, ada göre sıralar', async () => {
    await seed()
    expect(await names('press')).toEqual(['French Press'])
    expect(await names('kavrum')).toEqual(['Kahve Çekirdeği'])
    expect(await names('e')).toEqual(['French Press', 'Kahve Çekirdeği', 'Termos 500ml'])
    expect(await names('TERMOS')).toEqual(['Termos 500ml'])
  })

  it('boş aramada tüm ürünleri id sırasıyla döner', async () => {
    await seed()
    expect(await names('   ')).toHaveLength(5)
    expect(await names(null)).toEqual(await names(''))
  })

  it('SQL injection denemeleri hata vermez ve veri sızdırmaz', async () => {
    await seed()
    for (const q of ["'", "' OR 1=1 --", "x' OR '1'='1", "'; DROP TABLE Product; --", "' UNION SELECT id, email, full_name, 0, 0, '', 0, 0 FROM Customer --", '--']) {
      const result = await searchProducts(q)
      expect(result).toEqual([])
    }
    expect(await prisma.product.count()).toBe(5)
  })

  it('% ve _ joker değil düz metin olarak aranır', async () => {
    await seed()
    expect(await names('%')).toEqual(['%100 Pamuk Havlu'])
    expect(await names('_')).toEqual(['USB_C Kablo'])
  })

  it('sonuçta yalnızca ürün alanları vardır', async () => {
    await seed()
    const [p] = await searchProducts('Termos')
    expect(Object.keys(p).sort()).toEqual(['category', 'createdAt', 'description', 'id', 'name', 'price', 'stock', 'updated_at'])
  })
})

describe('kategori filtresi', () => {
  it('kategorileri tekrarsız ve Türkçe alfabetik döner', async () => {
    await addProduct({ name: 'A', category: 'outdoor' })
    await addProduct({ name: 'B', category: 'çay' })
    await addProduct({ name: 'C', category: 'mutfak' })
    await addProduct({ name: 'D', category: 'mutfak' })
    await addProduct({ name: 'E', category: 'ev' })
    expect(await listCategories()).toEqual(['çay', 'ev', 'mutfak', 'outdoor'])
  })

  it('yalnız kategoriyle o kategorinin ürünlerini döner', async () => {
    await seed()
    expect(await namesIn('', 'mutfak')).toEqual(['French Press', 'Kahve Çekirdeği'])
  })

  it('metin ve kategori birlikte uygulanır', async () => {
    await seed()
    expect(await namesIn('e', 'mutfak')).toEqual(['French Press', 'Kahve Çekirdeği'])
    expect(await namesIn('termos', 'mutfak')).toEqual([])
    expect(await namesIn('termos', 'outdoor')).toEqual(['Termos 500ml'])
  })

  it('olmayan kategoride boş liste döner', async () => {
    await seed()
    expect(await namesIn('', 'yok-boyle-kategori')).toEqual([])
  })

  it('boş kategori (Tümü) filtre uygulamaz', async () => {
    await seed()
    expect(await namesIn('', '')).toHaveLength(5)
    expect(await namesIn('', null)).toHaveLength(5)
  })
})
