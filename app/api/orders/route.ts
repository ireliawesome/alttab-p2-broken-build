import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import prisma from '@/lib/db'
import { getCart, saveCart } from '@/lib/cart'
import { createOrder } from '@/lib/orders'
import { toResponse } from '@/lib/result'
import { CUSTOMER_COOKIE, DEFAULT_CUSTOMER_ID } from '@/lib/config'

export const dynamic = 'force-dynamic'

export async function GET() {
  const store = await cookies()
  const customerId = Number(store.get(CUSTOMER_COOKIE)?.value || DEFAULT_CUSTOMER_ID)
  const orders = await prisma.order.findMany({
    where: { customerId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(orders)
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const result = await createOrder(body, await getCart())
  if (result.ok) {
    await saveCart([])
    const store = await cookies()
    store.set(CUSTOMER_COOKIE, String(result.value.customerId), { path: '/' })
  }
  return toResponse(result)
}
