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
lib/
  orders.ts     sipariş iş kuralları
  validation.ts girdi doğrulaması
  result.ts     servis sonuç tipi ve HTTP yanıtı
  messages.ts   istemciyle paylaşılan mesajlar
  pricing.ts    fiyat hesabı
  config.ts     ayarlar
  db.ts, cart.ts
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
- Sipariş: `/checkout` → `POST /api/orders` → `lib/orders.ts` → `createOrder()`. Stok, sipariş kaydıyla aynı transaction içinde koşullu düşülür; eşzamanlı siparişlerde stok eksiye düşmez.
- Hatalar: alan hataları `400 { fieldErrors }`, yetersiz stok `409 { error }`, beklenmeyen hata `500 { error }`. Başarılı yanıt `{ id, customerId, total }`.
