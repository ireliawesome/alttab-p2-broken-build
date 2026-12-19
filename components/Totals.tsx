import { formatTL } from '@/utils/money'

type Props = {
  subtotal: number
  discount: number
  tax: number
  total: number
  children?: React.ReactNode
}

export default function Totals({ subtotal, discount, tax, total, children }: Props) {
  return (
    <div className="totals card">
      <div>
        <span>Ara toplam</span>
        <span>{formatTL(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div>
          <span>İndirim</span>
          <span>-{formatTL(discount)}</span>
        </div>
      )}
      <div>
        <span>KDV</span>
        <span>{formatTL(tax)}</span>
      </div>
      <div className="grand">
        <span>Toplam</span>
        <span>{formatTL(total)}</span>
      </div>
      {children}
    </div>
  )
}
