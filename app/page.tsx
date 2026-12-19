import Link from 'next/link'
import ProductList from '@/components/productList'
import { listCategories } from '@/lib/catalog'
import { VOLUME_DISCOUNT_TEXT } from '@/lib/pricing'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Dükkan · Kış seçkisi</p>
          <h1 className="display">
            Her gün
            <br />
            için iyi
            <br />
            şeyler.
          </h1>
          <p className="hero-lead">Mutfaktan masaya, evden kampa; az ama iyi seçilmiş ürünler.</p>
          <Link href="#urunler" className="button button-light">
            Ürünlere göz at
          </Link>
        </div>
      </section>

      <section id="urunler" className="section">
        <div className="section-head">
          <h2 className="display display-md">Ürünler</h2>
          <p className="muted">{VOLUME_DISCOUNT_TEXT}, sepette otomatik uygulanır.</p>
        </div>
        <ProductList categories={await listCategories()} />
      </section>
    </>
  )
}
