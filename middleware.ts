// /api/admin altındaki tüm uç noktalar yönetici oturumu ister; koruma tek yerde, burada tanımlıdır.
import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_COOKIE } from '@/lib/config'
import { isValidAdminToken } from '@/lib/session'

export const ADMIN_REQUIRED_MESSAGE = 'Bu işlem için yönetici girişi gerekli.'

export function middleware(req: NextRequest) {
  if (isValidAdminToken(req.cookies.get(ADMIN_COOKIE)?.value)) return NextResponse.next()
  return NextResponse.json({ error: ADMIN_REQUIRED_MESSAGE }, { status: 401 })
}

export const config = {
  matcher: ['/api/admin', '/api/admin/:path*'],
  runtime: 'nodejs',
}
