import { NextResponse } from 'next/server'
import { createProduct, listAllProducts, updateProduct } from '@/lib/products'
import { toResponse } from '@/lib/result'

export const dynamic = 'force-dynamic'

export async function GET() {
  return NextResponse.json(await listAllProducts())
}

export async function POST(req: Request) {
  return toResponse(await createProduct(await req.json().catch(() => null)))
}

export async function PUT(req: Request) {
  return toResponse(await updateProduct(await req.json().catch(() => null)))
}
