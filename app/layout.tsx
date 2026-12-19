import './globals.css'
import Link from 'next/link'
import Header from '@/components/Header'
import { VOLUME_DISCOUNT_TEXT } from '@/lib/pricing'

export const metadata = {
  title: 'Dükkan — Her gün için iyi şeyler',
  description: 'Mutfak, ev, elektronik ve outdoor için özenle seçilmiş ürünler.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body>
        <Header />
        <main>{children}</main>
        <footer className="site-footer">
          <span className="brand">Dükkan</span>
          <span>Her gün için iyi şeyler. {VOLUME_DISCOUNT_TEXT}.</span>
          <Link href="/#urunler">Alışverişe başla</Link>
        </footer>
      </body>
    </html>
  )
}
