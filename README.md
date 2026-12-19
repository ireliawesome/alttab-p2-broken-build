# Dükkan

Ürün listeleme, sepet, sipariş ve basit bir yönetim paneli içeren mini e-ticaret uygulaması. Next.js (App Router) + Prisma (SQLite).

## Kurulum

```bash
npm install          # postinstall adımı Prisma Client'ı üretir
npm run setup        # şemayı veritabanına uygular ve örnek veriyi yükler
npm run dev          # http://localhost:3000
```

`npm run setup` ve `npm run seed` **mevcut verileri siler**.

Veritabanı adresi `.env` içindeki `DATABASE_URL` ile belirlenir (varsayılan `prisma/dev.db`).

## Komutlar

| Komut               | Ne yapar                                   |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Geliştirme sunucusu                        |
| `npm run build`     | Üretim derlemesi                           |
| `npm test`          | Vitest testleri (testlerin tip denetimi de) |
| `npm run typecheck` | TypeScript tip denetimi                    |
| `npm run db:push`   | Prisma şemasını veritabanına uygular       |
| `npm run seed`      | Örnek veriyi yükler (verileri siler)       |

## Klasörler

```
app/          sayfalar ve API route'ları (app/api)
components/   UI bileşenleri
lib/          veritabanı, fiyat hesabı (pricing.ts), ayarlar (config.ts), sepet çerezi
utils/        küçük yardımcılar (para biçimi, sipariş durum etiketleri, çerez ayrıştırma)
helpers/      tarih ve sepet yardımcıları
prisma/       şema ve seed
tests/        testler
```

## Fiyat hesabı

Sepet ve sipariş tutarları yalnızca `lib/pricing.ts` içindeki `calculateTotal()` ile hesaplanır. Sıra:

1. Ara toplam
2. Hacim indirimi: ara toplam **1000 TL'nin üzerindeyse** %10
3. Kupon indirimi: hacim indiriminden sonraki tutara uygulanır
4. KDV: indirimlerden sonra kalan tutarın **%20**'si

Sepet API'si (`GET /api/cart`) tutarları sunucuda hesaplayıp döner; sayfalar kendi hesaplarını yapmaz. Sipariş oluşurken hesaplanan tutarlar `Order` satırına kaydedilir ve sipariş sayfaları bu kayıtlı değerleri gösterir.

## Sepet ve sipariş

- Sepet `cart` çerezinde tutulur.
- Sipariş: `/checkout` → `POST /api/orders`.
