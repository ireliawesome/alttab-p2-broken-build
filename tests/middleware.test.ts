import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { config, middleware } from '@/middleware'
import { createAdminToken, signValue } from '@/lib/session'

const request = (cookie?: string) =>
  new NextRequest('http://localhost/api/admin/products', { method: 'PUT', headers: cookie ? { cookie } : {} })

describe('admin API koruması', () => {
  it('oturumsuz isteği 401 ile reddeder', async () => {
    const res = middleware(request())
    expect(res.status).toBe(401)
    expect(await res.json()).toEqual({ error: 'Bu işlem için yönetici girişi gerekli.' })
  })

  it('imzasız, sahte veya müşteri çereziyle gelen isteği reddeder', () => {
    for (const cookie of ['admin=admin:' + Date.now(), 'admin=admin:1.sahte', 'admin=' + signValue('42'), 'customer=' + signValue('1')]) {
      expect(middleware(request(cookie)).status).toBe(401)
    }
  })

  it('süresi dolmuş yönetici çerezini reddeder', () => {
    expect(middleware(request('admin=' + createAdminToken(Date.now() - 9 * 60 * 60 * 1000))).status).toBe(401)
  })

  it('geçerli yönetici çereziyle isteği geçirir', () => {
    const res = middleware(request('admin=' + createAdminToken()))
    expect(res.headers.get('x-middleware-next')).toBe('1')
  })

  it('tüm /api/admin yollarını kapsar', () => {
    expect(config.matcher).toEqual(['/api/admin', '/api/admin/:path*'])
  })
})
