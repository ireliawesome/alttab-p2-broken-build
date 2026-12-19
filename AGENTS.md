# AGENTS.md

Bu repoda çalışan geliştiriciler ve kodlama ajanları için kurallar. Kurulum ve klasör yapısı için `README.md` dosyasına bakın.

## Mimari

Bir istek şu yolu izler: **sayfa veya API route → `lib/` altındaki servis modülü (ör. `lib/orders.ts`) → Prisma**.

- **İş kuralları** servis modüllerinde olur. Route handler'lar ve sayfalar kural içermez; girdiyi servise verir, sonucu `toResponse` ile döner. Servisler Next.js'e (`cookies()` vb.) bağlı değildir; çerez okuma/yazma route'ta kalır.
- **Girdi doğrulaması** `lib/validation.ts` içindedir.
- **Sonuç tipi:** Servisler `lib/result.ts`'teki `Result<T>` döner. Hata `{ ok: false, reason, error?, fieldErrors? }` biçimindedir. `toResponse` durum kodunu verir: `invalid` → 400, `forbidden` → 403, `not_found` → 404, `conflict` → 409, `error` → 500. Hata gövdesi `{ "error": "...", "fieldErrors": { "alan": "..." } }` biçimindedir.
- **Ham SQL** (`$queryRawUnsafe`, `$executeRawUnsafe`) kullanıcı girdisiyle kullanılmaz; sorgular Prisma ile yazılır.
- **Stok** değişiklikleri sipariş kaydıyla aynı `prisma.$transaction` içinde ve koşullu (`stock >= adet`) yapılır.
- **Fiyat:** Tutar hesabı yalnızca `lib/pricing.ts` → `calculateTotal()` içinde olur. Sayfa, bileşen veya route içinde toplam, indirim ya da KDV hesaplanmaz. Oranlar ve eşikler `lib/config.ts` içindedir.
- **Kayıtlı tutarlar:** Sipariş sayfaları tutarı yeniden hesaplamaz, `Order` satırındaki değerleri gösterir.
- **Şema:** Tablolar `prisma/schema.prisma` içindedir. Şema değişince `npm run db:push` çalıştırılır ve `prisma/seed.ts` güncel tutulur.
- Sırlar (şifreler, anahtarlar) koda yazılmaz ve istemciye giden (`'use client'`) dosyalardan import edilmez. Ortam değişkeninden okunur, `.env.example`'da boş olarak belgelenir, yerelde `.env.local`'a yazılır.
- **Oturum:** Müşteri kimliği ve yönetici oturumu yalnızca `lib/session.ts` ile okunur/yazılır (imzalı çerez). Yönetici yetkisi her zaman sunucuda denetlenir; istemci tarafı bayraklar (`sessionStorage` vb.) yetki için kullanılmaz. Yöneticiye özel API'ler `app/api/admin/` altına konur; `middleware.ts` bu yolun tamamını korur. Bu klasör dışına yönetici uç noktası eklenmez. Müşteriye ait veri sorgularında `customerId` koşulu servis içinde uygulanır; başkasına ait kayıt `not_found` döner.

## Mesajlar

- Kullanıcıya gösterilen mesajlar Türkçedir ve nokta ile biter.
- Aynı mesaj birden fazla yerde kullanılıyorsa tek bir sabitte tutulur. İstemci bileşenlerinin de kullandığı mesajlar `lib/messages.ts` içindedir (bu dosya sunucu koduna import etmez).

## Testler

- Testler `tests/` altındadır ve Vitest ile çalışır (`*.test.ts`). `npm test` testlerin tip denetimini de yapar.
- Veritabanı testleri geçici bir SQLite dosyası kullanır (`vitest.config.ts` + `tests/global-setup.ts`); `prisma/dev.db`'ye dokunmaz. Dosyalar sırayla çalışır. Veritabanı kullanan test dosyası `useCleanDatabase()` çağırır; örnek veri yardımcıları `tests/helpers.ts` içindedir.
- Servis kuralları servis adına göre (`orders.test.ts` …), doğrulamalar `validation.test.ts`'te test edilir.
- Testlerde kullanıcı mesajlarının beklenen metni açıkça yazılır; mesaj sabitleri testte import edilmez.
- Testler bugünün gerçek tarihine bağlı olmamalıdır.
- Sayfa testi altyapısı yoktur. Arayüz değişiklikleri tarayıcıda elle doğrulanır ve PR açıklamasına yazılır.

## Doğrulama

Bir değişikliği bitmiş saymadan önce şunların hepsi yeşil olmalıdır:

```bash
npm test
npm run typecheck
npm run build
```

## Yerel geliştirme

- `npm run dev` uygulamayı `http://localhost:3000` adresinde başlatır.
- `npm run seed` ve `npm run setup` **mevcut verileri siler**. Kullanıcıya sormadan çalıştırılmaz.

## İş akışı

- Bu repo `mcanbildiren/alttab-p2-broken-build`'in fork'udur. `origin` fork'tur, `upstream` orijinal repodur. PR'lar fork'a açılır: `gh pr create --repo ireliawesome/alttab-p2-broken-build --base main`.
- İşler Vikunja'daki "P2 · Dükkan Board"dan gelir. Her task için `main`'den ayrı bir branch açılır ve her task ayrı bir PR olur.
- `main`'e doğrudan push yapılmaz; değişiklikler PR ile girer ve squash ile merge edilir.
- PR açıklamasında özet ve test planı bulunur: çalıştırılan komutlar, elle yapılan denemeler ve denenmeyen noktalar.
- PR merge edilince Vikunja'daki task güncellenir: kabul kriterleri işaretlenir, markdown özet yorum eklenir (PR linki, merge commit'i, doğrulama), task "Bitti" sütununa taşınır ve ilerleme %100 yapılır.
