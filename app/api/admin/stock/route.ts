import { updateStock } from '@/lib/products'
import { toResponse } from '@/lib/result'

export async function POST(req: Request) {
  return toResponse(await updateStock(await req.json().catch(() => null)))
}
