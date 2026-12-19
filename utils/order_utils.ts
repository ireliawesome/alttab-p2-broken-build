export function order_status_label(status: string) {
  switch (status) {
    case 'PENDING':
      return 'Hazırlanıyor'
    case 'SHIPPED':
      return 'Kargoda'
    case 'CANCELLED':
      return 'İptal edildi'
    default:
      return status
  }
}

export function formatOrderNo(id: number) {
  return 'SP-' + String(id).padStart(6, '0')
}
