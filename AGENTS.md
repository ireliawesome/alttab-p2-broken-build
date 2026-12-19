# AGENTS.md

Bu repoda çalışan geliştiriciler ve kodlama ajanları için kurallar. Kurulum ve klasör yapısı için `README.md` dosyasına bakın.

## Mimari

- **Fiyat:** Tutar hesabı yalnızca `lib/pricing.ts` → `calculateTotal()` içinde olur. Sayfa, bileşen veya route içinde toplam, indirim ya da KDV hesaplanmaz. Oranlar ve eşikler `lib/config.ts` içindedir.
- **Kayıtlı tutarlar:** Sipariş sayfaları tutarı yeniden hesaplamaz, `Order` satırındaki değerleri gösterir.
- **Şema:** Tablolar `prisma/schema.prisma` içindedir. Şema değişince `npm run db:push` çalıştırılır ve `prisma/seed.ts` güncel tutulur.
- Sırlar (şifreler, anahtarlar) koda yazılmaz ve istemciye giden (`'use client'`) dosyalardan import edilmez.

## Mesajlar

- Kullanıcıya gösterilen mesajlar Türkçedir ve nokta ile biter.
- Aynı mesaj birden fazla yerde kullanılıyorsa tek bir sabitte tutulur.

## Testler

- Testler `tests/` altındadır ve Vitest ile çalışır (`*.test.ts`). `npm test` testlerin tip denetimini de yapar.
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
