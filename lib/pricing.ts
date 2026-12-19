/**
 * Pricing
 *
 * Sepet ve sipariş tutarları yalnızca bu modül üzerinden hesaplanır.
 * Sıra: ara toplam → hacim indirimi → kupon indirimi → KDV.
 */
import { TAX_RATE, DISCOUNT_THRESHOLD, DISCOUNT_RATE } from './config'
import { round2 } from '@/utils/money'

export interface PriceLine {
  unitPrice: number
  quantity: number
}

export interface PriceResult {
  subtotal: number
  volumeDiscount: number
  couponDiscount: number
  discount: number
  tax: number
  total: number
}

export function calculateTotal(lines: PriceLine[], couponPercent = 0): PriceResult {
  const subtotal = round2(lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0))
  const volumeDiscount = subtotal > DISCOUNT_THRESHOLD ? round2(subtotal * DISCOUNT_RATE) : 0
  const couponDiscount = applyCoupon(subtotal - volumeDiscount, couponPercent)
  const discount = round2(volumeDiscount + couponDiscount)
  const tax = round2((subtotal - discount) * TAX_RATE)

  return {
    subtotal,
    volumeDiscount,
    couponDiscount,
    discount,
    tax,
    total: round2(subtotal - discount + tax),
  }
}

export function applyCoupon(amount: number, percent: number) {
  if (percent <= 0 || percent > 100) return 0
  return round2((amount * percent) / 100)
}

export const VOLUME_DISCOUNT_TEXT = `${DISCOUNT_THRESHOLD} ₺ üzeri siparişlerde %${DISCOUNT_RATE * 100} indirim`
