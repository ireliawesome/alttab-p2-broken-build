import { NextResponse } from 'next/server'
import { searchProducts } from '@/lib/catalog'

export const dynamic = 'force-dynamic'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  return NextResponse.json(await searchProducts(searchParams.get('q'), searchParams.get('category')))
}
