// İmzalı çerezler: müşteri ve yönetici oturumu. İmza, çerezin tarayıcıda değiştirilmesini engeller.
import { createHmac, timingSafeEqual } from 'crypto'
import { cookies } from 'next/headers'
import { ADMIN_COOKIE, ADMIN_SESSION_HOURS, CUSTOMER_COOKIE } from './config'

function secret() {
  const value = process.env.SESSION_SECRET
  if (value) return value
  if (process.env.NODE_ENV === 'production') throw new Error('SESSION_SECRET ortam değişkeni tanımlı değil')
  return 'yalnizca-gelistirme-icin-session-secret'
}

const signature = (value: string) => createHmac('sha256', secret()).update(value).digest('base64url')

export function signValue(value: string) {
  return value + '.' + signature(value)
}

export function verifyValue(signed: string | undefined): string | null {
  if (!signed) return null
  const i = signed.lastIndexOf('.')
  if (i <= 0) return null
  const value = signed.slice(0, i)
  const given = Buffer.from(signed.slice(i + 1))
  const expected = Buffer.from(signature(value))
  return given.length === expected.length && timingSafeEqual(given, expected) ? value : null
}

export const cookieOptions = {
  path: '/',
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
}

export async function getSessionCustomerId(): Promise<number | null> {
  const store = await cookies()
  const id = Number(verifyValue(store.get(CUSTOMER_COOKIE)?.value))
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function setSessionCustomer(customerId: number) {
  const store = await cookies()
  store.set(CUSTOMER_COOKIE, signValue(String(customerId)), { ...cookieOptions, maxAge: 60 * 60 * 24 * 365 })
}

const ADMIN_SESSION_MS = ADMIN_SESSION_HOURS * 60 * 60 * 1000

export function createAdminToken(now = Date.now()) {
  return signValue('admin:' + now)
}

// Yönetici çerezi imzalıysa ve süresi dolmadıysa geçerlidir.
export function isValidAdminToken(token: string | undefined, now = Date.now()) {
  const value = verifyValue(token)
  if (!value?.startsWith('admin:')) return false
  const issuedAt = Number(value.slice('admin:'.length))
  return Number.isFinite(issuedAt) && issuedAt <= now && now - issuedAt < ADMIN_SESSION_MS
}

export async function isAdmin() {
  const store = await cookies()
  return isValidAdminToken(store.get(ADMIN_COOKIE)?.value)
}

export async function setAdminSession() {
  const store = await cookies()
  store.set(ADMIN_COOKIE, createAdminToken(), { ...cookieOptions, maxAge: ADMIN_SESSION_MS / 1000 })
}

export async function clearAdminSession() {
  const store = await cookies()
  store.delete(ADMIN_COOKIE)
}
