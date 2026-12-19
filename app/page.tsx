import ProductList from '@/components/productList'
import { listCategories } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  return (
    <div>
      <h1>Ürünler</h1>
      <ProductList categories={await listCategories()} />
    </div>
  )
}
