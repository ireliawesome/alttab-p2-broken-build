// Ürün görselleri ve kategori renkleri. İstemci bileşenleri de kullanır; sunucu koduna import etmez.

const CATEGORY_COLORS: Record<string, string> = {
  mutfak: '#C8643B',
  elektronik: '#1F5C63',
  ev: '#9FAE8A',
  outdoor: '#D6A23A',
  kirtasiye: '#E8B4A6',
}

export const categoryColor = (category: string) => CATEGORY_COLORS[category] ?? '#B9A992'

// Açık zemin rengi üzerinde koyu, koyu zemin üzerinde açık yazı.
export const categoryInk = (category: string) => (['elektronik', 'mutfak'].includes(category) ? '#F4EDE4' : '#1E1A17')

const IMAGES = new Set([
  'espresso-makinesi',
  'kahve-cekirdegi-1kg',
  'french-press',
  'mekanik-klavye',
  'kablosuz-mouse',
  'usb-c-hub',
  'masa-lambasi',
  'termos-500ml',
  'kamp-sandalyesi',
  'not-defteri-a5',
])

const TR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }

export const slugify = (text: string) =>
  text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]/g, (c) => TR[c])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export function productImage(name: string): string | null {
  const slug = slugify(name)
  return IMAGES.has(slug) ? `/images/products/${slug}.jpg` : null
}
