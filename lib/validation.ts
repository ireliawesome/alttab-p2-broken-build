// Kullanıcı girdilerinin doğrulaması.

// Sayı ya da sayı metni kabul eder (form alanları metin gönderir).
function toNumber(value: unknown) {
  if (typeof value === 'number') return value
  if (typeof value === 'string' && value.trim() !== '') return Number(value)
  return NaN
}

export const STOCK_MESSAGE = 'Stok 0 veya daha büyük bir tam sayı olmalıdır.'
export const PRICE_MESSAGE = "Fiyat 0'dan büyük olmalıdır."
export const NAME_MESSAGE = 'Ürün adı zorunludur.'

export function validateStock(value: unknown): { value: number; error?: string } {
  const stock = toNumber(value)
  return Number.isInteger(stock) && stock >= 0 ? { value: stock } : { value: 0, error: STOCK_MESSAGE }
}

export function validatePrice(value: unknown): { value: number; error?: string } {
  const price = toNumber(value)
  return Number.isFinite(price) && price > 0 ? { value: Math.round(price * 100) / 100 } : { value: 0, error: PRICE_MESSAGE }
}

export type ProductInput = { name?: string; description?: string; price?: number; stock?: number; category?: string }

// create: ad, fiyat zorunlu. update: yalnızca gönderilen alanlar denetlenir.
export function validateProduct(body: any, mode: 'create' | 'update') {
  const value: ProductInput = {}
  const fieldErrors: Record<string, string> = {}
  const has = (key: string) => body?.[key] !== undefined

  if (mode === 'create' || has('name')) {
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (name) value.name = name
    else fieldErrors.name = NAME_MESSAGE
  }
  if (mode === 'create' || has('price')) {
    const r = validatePrice(body?.price)
    if (r.error) fieldErrors.price = r.error
    else value.price = r.value
  }
  if (mode === 'create' || has('stock')) {
    const r = validateStock(body?.stock ?? 0)
    if (r.error) fieldErrors.stock = r.error
    else value.stock = r.value
  }
  if (mode === 'create' || has('category')) {
    value.category = (typeof body?.category === 'string' && body.category.trim()) || 'genel'
  }
  if (mode === 'create' || has('description')) {
    value.description = typeof body?.description === 'string' ? body.description.trim() : ''
  }
  return { value, fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined }
}

export type CheckoutInput = { name: string; email: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateCheckout(body: any): { value: CheckoutInput; fieldErrors?: Record<string, string> } {
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : ''
  const fieldErrors: Record<string, string> = {}

  if (!name) fieldErrors.name = 'Ad soyad zorunludur.'
  if (!email) fieldErrors.email = 'E-posta zorunludur.'
  else if (!EMAIL_PATTERN.test(email)) fieldErrors.email = 'Geçerli bir e-posta adresi girin.'

  return { value: { name, email }, fieldErrors: Object.keys(fieldErrors).length ? fieldErrors : undefined }
}
