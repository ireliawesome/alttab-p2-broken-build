import Link from 'next/link'
import { notFound } from 'next/navigation'
import prisma from '@/lib/db'
import { formatTL } from '@/utils/money'
import AddToCartButton from '@/components/add_to_cart_button'
import ProductImage from '@/components/ProductImage'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await prisma.product.findUnique({ where: { id: Number(id) } })
  if (!product) notFound()

  return (
    <div className="product-detail">
      <ProductImage name={product.name} category={product.category} priority />
      <div className="product-detail-info">
        <Link href="/#urunler" className="back-link">
          ← Tüm ürünler
        </Link>
        <span className="eyebrow">{product.category}</span>
        <h1 className="display display-md">{product.name}</h1>
        <p className="lead">{product.description}</p>
        <p className="price price-lg">
          {formatTL(product.price)} <span className="muted">+ KDV</span>
        </p>
        <p className={product.stock > 0 ? 'stock' : 'stock stock-out'}>
          {product.stock > 0 ? `Stokta ${product.stock} adet` : 'Stokta yok'}
        </p>
        <AddToCartButton productId={product.id} disabled={product.stock <= 0} />
      </div>
    </div>
  )
}
