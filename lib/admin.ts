// Yönetici iş kuralları: şifre doğrulama.
import { createHash, timingSafeEqual } from 'crypto'
import { fail, ok, Result } from './result'

export const WRONG_PASSWORD_MESSAGE = 'Hatalı şifre.'
export const ADMIN_DISABLED_MESSAGE = 'Yönetici girişi yapılandırılmamış.'

const hash = (value: string) => createHash('sha256').update(value).digest()

// Şifre ADMIN_PASSWORD ortam değişkeninden okunur; tanımlı değilse giriş kapalıdır.
export function checkAdminPassword(password: unknown, expected = process.env.ADMIN_PASSWORD): Result<true> {
  if (!expected) return fail('forbidden', ADMIN_DISABLED_MESSAGE)
  if (typeof password !== 'string' || !timingSafeEqual(hash(password), hash(expected))) {
    return fail('invalid', WRONG_PASSWORD_MESSAGE)
  }
  return ok(true)
}
