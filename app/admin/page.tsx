import { listAllProducts } from '@/lib/products'
import { isAdmin } from '@/lib/session'
import AdminLogin from '@/components/AdminLogin'
import AdminPanel from '@/components/AdminPanel'

export const dynamic = 'force-dynamic'

// Yetki sunucuda denetlenir; giriş yapılmadıysa ürün verisi sayfaya hiç gelmez.
export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin />
  const products = await listAllProducts()
  return <AdminPanel products={products} />
}
