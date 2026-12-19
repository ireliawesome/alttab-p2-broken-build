import { categoryColor, categoryInk, productImage } from '@/lib/media'

// Görseli olmayan ürünlerde kategori renginde, baş harfli bir zemin gösterilir.
export default function ProductImage({ name, category, priority }: { name: string; category: string; priority?: boolean }) {
  const src = productImage(name)
  return (
    <div className="product-media" style={{ background: categoryColor(category), color: categoryInk(category) }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={name} loading={priority ? 'eager' : 'lazy'} />
      ) : (
        <span className="product-media-initial">{name.charAt(0)}</span>
      )}
    </div>
  )
}
