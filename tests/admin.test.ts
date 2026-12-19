import { describe, it, expect } from 'vitest'
import { checkAdminPassword } from '@/lib/admin'
import { createAdminToken, isValidAdminToken, signValue } from '@/lib/session'

describe('checkAdminPassword', () => {
  it('doğru şifreyi kabul eder', () => {
    expect(checkAdminPassword('gizli-sifre', 'gizli-sifre')).toEqual({ ok: true, value: true })
  })

  it('yanlış ya da metin olmayan şifreyi reddeder', () => {
    for (const password of ['yanlis', '', 'gizli-sifre ', undefined, 123]) {
      expect(checkAdminPassword(password, 'gizli-sifre')).toEqual({ ok: false, reason: 'invalid', error: 'Hatalı şifre.' })
    }
  })

  it('şifre tanımlı değilse giriş kapalıdır', () => {
    expect(checkAdminPassword('', '')).toEqual({
      ok: false,
      reason: 'forbidden',
      error: 'Yönetici girişi yapılandırılmamış.',
    })
    expect(checkAdminPassword('herhangi', undefined)).toMatchObject({ ok: false, reason: 'forbidden' })
  })
})

describe('yönetici çerezi', () => {
  const issued = Date.UTC(2026, 0, 10, 9, 0, 0)
  const hour = 60 * 60 * 1000

  it('8 saat boyunca geçerlidir', () => {
    const token = createAdminToken(issued)
    expect(isValidAdminToken(token, issued)).toBe(true)
    expect(isValidAdminToken(token, issued + 8 * hour - 1)).toBe(true)
    expect(isValidAdminToken(token, issued + 8 * hour)).toBe(false)
  })

  it('gelecekte verilmiş görünen çerezi reddeder', () => {
    expect(isValidAdminToken(createAdminToken(issued + hour), issued)).toBe(false)
  })

  it('imzasız, değiştirilmiş veya müşteri çerezini reddeder', () => {
    expect(isValidAdminToken('admin:' + issued, issued)).toBe(false)
    expect(isValidAdminToken(createAdminToken(issued).replace('admin:', 'admin:1'), issued)).toBe(false)
    expect(isValidAdminToken(signValue('42'), issued)).toBe(false)
    expect(isValidAdminToken('1', issued)).toBe(false)
    expect(isValidAdminToken(undefined, issued)).toBe(false)
  })
})
