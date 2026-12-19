import { NextResponse } from 'next/server'
import { checkAdminPassword } from '@/lib/admin'
import { toResponse } from '@/lib/result'
import { clearAdminSession, setAdminSession } from '@/lib/session'

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const result = checkAdminPassword(body?.password)
  if (result.ok === true) await setAdminSession()
  return toResponse(result)
}

export async function DELETE() {
  await clearAdminSession()
  return NextResponse.json({ ok: true })
}
