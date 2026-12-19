import Link from 'next/link'

export default function Header() {
  return (
    <header className="site-header">
      <Link href="/" className="brand">
        Dükkan
      </Link>
      <nav aria-label="Ana menü">
        <Link href="/#urunler">Ürünler</Link>
        <Link href="/orders">Siparişlerim</Link>
        <Link href="/admin">Yönetim</Link>
      </nav>
      <Link href="/cart" className="cart-link">
        Sepet
      </Link>
    </header>
  )
}
