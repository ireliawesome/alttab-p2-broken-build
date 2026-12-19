import { cancelOrder } from '@/lib/orders'
import { toResponse } from '@/lib/result'
import { getSessionCustomerId } from '@/lib/session'

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  return toResponse(await cancelOrder(Number(id), await getSessionCustomerId()))
}
