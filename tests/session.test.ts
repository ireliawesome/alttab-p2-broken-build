import { describe, it, expect } from 'vitest'
import { signValue, verifyValue } from '@/lib/session'

describe('imzalı çerez', () => {
  it('imzalı değeri geri okur', () => {
    expect(verifyValue(signValue('42'))).toBe('42')
  })

  it('değiştirilmiş veya imzasız değeri reddeder', () => {
    const signed = signValue('42')
    expect(verifyValue(signed.replace(/^42/, '43'))).toBeNull()
    expect(verifyValue('42')).toBeNull()
    expect(verifyValue('42.sahte')).toBeNull()
    expect(verifyValue(undefined)).toBeNull()
  })
})
