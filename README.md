# Dükkan

Ürün listeleme, sepet, sipariş ve basit bir yönetim paneli içeren mini e-ticaret uygulaması. Next.js (App Router) + Prisma (SQLite).

## Kurulum

```bash
npm install          # postinstall adımı Prisma Client'ı üretir
cp .env.example .env.local   # SESSION_SECRET (openssl rand -base64 32) ve ADMIN_PASSWORD'ü doldurun
npm run setup        # şemayı veritabanına uygular ve örnek veriyi yükler
npm run dev          # http://localhost:3000
```

`npm run setup` ve `npm run seed` **mevcut verileri siler**.

Veritabanı adresi `.env` içindeki `DATABASE_URL` ile belirlenir (varsayılan `prisma/dev.db`).

`SESSION_SECRET` müşteri çerezini imzalar. Geliştirmede tanımlı değilse sabit bir geliştirme anahtarı kullanılır; **üretimde zorunludur**, yoksa uygulama hata verir. Sırlar `.env.local`'a yazılır (git'e girmez).

`ADMIN_PASSWORD` yönetici paneli (`/admin`) şifresidir. Boşsa yönetici girişi kapalıdır.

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
  orders.ts     sipariş iş kuralları (oluşturma, listeleme, iptal)
  session.ts    imzalı müşteri ve yönetici çerezleri
  admin.ts      yönetici şifre doğrulaması
  catalog.ts    müşteriye açık ürün listesi ve arama
  products.ts   ürün yönetimi (ekleme, fiyat, stok)
  stock.ts      düşük stok kuralı (istemciyle paylaşılır)
middleware.ts   /api/admin/* için yönetici oturumu kontrolü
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

## Görünüm

- Tasarım: tek kahraman obje + editoryal ürün ızgarası. Yazı tipleri `public/fonts/` (Anton başlık, DM Sans metin, ikisi de OFL).
- Ürün görselleri `public/images/products/<slug>.jpg`; eşleme ve kategori renkleri `lib/media.ts`. Görseli olmayan ürün kategori renginde baş harfle gösterilir.

## Fiyat hesabı

Sepet ve sipariş tutarları yalnızca `lib/pricing.ts` içindeki `calculateTotal()` ile hesaplanır. Sıra:

1. Ara toplam
2. Hacim indirimi: ara toplam **1000 TL'nin üzerindeyse** %10
3. Kupon indirimi: hacim indiriminden sonraki tutara uygulanır
4. KDV: indirimlerden sonra kalan tutarın **%20**'si

Sepet API'si (`GET /api/cart`) tutarları sunucuda hesaplayıp döner; sayfalar kendi hesaplarını yapmaz. Sipariş oluşurken hesaplanan tutarlar `Order` satırına kaydedilir ve sipariş sayfaları bu kayıtlı değerleri gösterir.

## Arama

`GET /api/search?q=...&category=...` → `lib/catalog.ts` → `searchProducts()`. `category` tam eşleşmeyle filtreler; boşsa ("Tümü") filtre yoktur. Ürün listesindeki seçim kutusu `listCategories()`'ten gelir (tekrarsız, Türkçe alfabetik). Ad ve açıklamada, büyük/küçük harf duyarsız (ASCII) arar; sonuçlar ada göre sıralıdır, boş arama tüm ürünleri döner. Kullanıcı metni SQL'e eklenmez; `%` ve `_` düz metin olarak aranır.

## Sepet ve sipariş

- Sepet `cart` çerezinde tutulur.
- Sipariş: `/checkout` → `POST /api/orders` → `lib/orders.ts` → `createOrder()`. Stok, sipariş kaydıyla aynı transaction içinde koşullu düşülür; eşzamanlı siparişlerde stok eksiye düşmez.
- Müşteri kimliği imzalı, `httpOnly` `customer` çerezinde tutulur (`lib/session.ts`). Sipariş listesi, detayı ve iptali yalnızca bu çerezin sahibine açıktır; başkasının siparişi 404 döner. Giriş sistemi yoktur: checkout'ta girilen e-postanın müşterisi oturuma yazılır.
- İptal: `POST /api/orders/[id]/cancel`. Yalnızca "Hazırlanıyor" (`PENDING`) sipariş iptal edilir; durum değişikliği ve stok iadesi tek transaction içinde ve koşullu yapılır, çift iptalde stok iki kez artmaz.
- Hatalar: alan hataları `400 { fieldErrors }`, yetersiz stok `409 { error }`, beklenmeyen hata `500 { error }`. Başarılı yanıt `{ id, customerId, total }`.

## Yönetim paneli

- `/admin` sunucu bileşenidir; yönetici çerezi yoksa yalnızca giriş formu döner, ürün verisi sayfaya gelmez.
- Giriş: `POST /api/auth/admin` `{ password }` → şifre sunucuda `ADMIN_PASSWORD` ile karşılaştırılır, başarılıysa imzalı, `httpOnly`, 8 saat geçerli `admin` çerezi verilir. Çıkış: `DELETE /api/auth/admin`.
- `/api/admin/*` uç noktalarının tamamı `middleware.ts` ile korunur (Node.js runtime): geçerli yönetici çerezi yoksa `401 { error: "Bu işlem için yönetici girişi gerekli." }`. Bu klasöre eklenen yeni uç nokta da kendiliğinden korunur. Giriş uç noktası bu yüzden `/api/auth/admin` altındadır.
- `GET/POST/PUT /api/admin/products`, `POST /api/admin/stock`: stok 0 veya daha büyük tam sayı, fiyat 0'dan büyük, yeni üründe ad zorunlu; aksi halde `400 { fieldErrors }`. Olmayan ürün `404`.
- Düşük stok: stoğu `LOW_STOCK_THRESHOLD` (`lib/config.ts`, 5) ve altında olan ürünler panelin üstündeki bantta en az stoklu önce listelenir ve tabloda vurgulanır. Bant, kaydedilmiş stok değerlerinden hesaplanır.
