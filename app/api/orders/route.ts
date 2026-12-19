import { NextResponse } from 'next/server'
import { getCart, saveCart } from '@/lib/cart'
import { createOrder, listOrders } from '@/lib/orders'
import { toResponse } from '@/lib/result'
import { getSessionCustomerId, setSessionCustomer } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(await listOrders(await getSessionCustomerId()))
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const result = await createOrder(body, await getCart())
  if (result.ok === true) {
    await saveCart([])
    await setSessionCustomer(result.value.customerId)
  }
  return toResponse(result)
}
