// Düşük stok kuralı. Sunucu ve yönetim paneli (istemci) aynı kuralı kullanır; bu dosya sunucu koduna import etmez.
import { LOW_STOCK_THRESHOLD } from './config'

export const isLowStock = (stock: number) => stock <= LOW_STOCK_THRESHOLD

// Stoğu eşik ve altında olan ürünler; en az stoklu önce, eşitlikte ada göre.
export function lowStockProducts<T extends { name: string; stock: number }>(products: T[]): T[] {
  return products
    .filter((p) => isLowStock(p.stock))
    .sort((a, b) => a.stock - b.stock || a.name.localeCompare(b.name, 'tr'))
}
