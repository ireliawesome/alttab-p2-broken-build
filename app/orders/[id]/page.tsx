import { notFound } from 'next/navigation'
import { canCancel, getOrder } from '@/lib/orders'
import { getSessionCustomerId } from '@/lib/session'
import { formatTL } from '@/utils/money'
import { order_status_label } from '@/utils/order_utils'
import { formatDate } from '@/helpers/date_helpers'
import Totals from '@/components/Totals'
import CancelOrderButton from '@/components/CancelOrderButton'

export const dynamic = 'force-dynamic'

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await getOrder(Number(id), await getSessionCustomerId())
  if (!order) notFound()

  return (
    <div>
      <h1>Sipariş #{order.id}</h1>
      <p className="muted">
        {formatDate(order.createdAt)} · {order.customer.full_name || order.customer.email} ·{' '}
        {order_status_label(order.status)}
      </p>
      {order.status === 'CANCELLED' && <div className="alert ok">Bu sipariş iptal edildi; ürünler stoğa geri eklendi.</div>}
      <table>
        <thead>
          <tr>
            <th>Ürün</th>
            <th>Adet</th>
            <th>Birim</th>
            <th>Tutar</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((it) => (
            <tr key={it.id}>
              <td>{it.product.name}</td>
              <td>{it.quantity}</td>
              <td>{formatTL(it.unitPrice)}</td>
              <td>{formatTL(it.unitPrice * it.quantity)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Totals subtotal={order.subtotal} discount={order.discount} tax={order.tax} total={order.total} />
      {canCancel(order.status) && <CancelOrderButton orderId={order.id} />}
    </div>
  )
}
