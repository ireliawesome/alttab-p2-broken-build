import { describe, it, expect } from 'vitest'
import { validateCheckout } from '@/lib/validation'

describe('validateCheckout', () => {
  it('geçerli girdiyi kırpar ve e-postayı küçük harfe çevirir', () => {
    const r = validateCheckout({ name: '  Ayşe Yılmaz ', email: ' Ayse@Example.COM ' })
    expect(r.fieldErrors).toBeUndefined()
    expect(r.value).toEqual({ name: 'Ayşe Yılmaz', email: 'ayse@example.com' })
  })

  it('boş ad soyad ve boş e-posta için alan hatası verir', () => {
    expect(validateCheckout({ name: '   ', email: '' }).fieldErrors).toEqual({
      name: 'Ad soyad zorunludur.',
      email: 'E-posta zorunludur.',
    })
  })

  it('geçersiz e-postayı reddeder', () => {
    for (const email of ['ayse', 'ayse@', 'ayse@example', 'ay se@example.com']) {
      expect(validateCheckout({ name: 'Ayşe', email }).fieldErrors).toEqual({
        email: 'Geçerli bir e-posta adresi girin.',
      })
    }
  })

  it('gövde yoksa iki alan için de hata verir', () => {
    expect(Object.keys(validateCheckout(null).fieldErrors!)).toEqual(['name', 'email'])
  })
})
