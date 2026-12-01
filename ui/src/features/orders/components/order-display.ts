import { Order, OrderItem } from '@/schema/order'

export const orderStatusClass: Record<string, string> = {
  paid: 'border-transparent bg-emerald-600 text-white',
  pending: 'border-transparent bg-amber-500 text-white',
  fulfilling: 'border-transparent bg-sky-600 text-white',
  failed: 'border-transparent bg-destructive text-white',
  cancelled: 'border-transparent bg-muted text-muted-foreground',
  expired: 'border-transparent bg-muted text-muted-foreground',
  rejected: 'border-transparent bg-destructive text-white',
}

export function formatCard(card: string) {
  const digits = card.replace(/\D/g, '')
  if (digits.length < 4) return card || '—'
  return digits.replace(/(.{4})/g, '$1-').replace(/-$/, '')
}

export function formatTomans(amount: number) {
  return `${amount.toLocaleString('en-US')} toman`
}

export function orderLines(order: Order): OrderItem[] {
  if (order.items && order.items.length > 0) return order.items
  return [
    {
      kind: order.kind,
      config_name: order.config_name,
      plan_title: order.plan_name || order.plan_title,
      traffic_gb: order.traffic_gb,
      duration_days: order.duration_days,
      amount_tomans: order.amount_tomans,
      config_id: order.config_id,
      peer_name: order.peer_name,
    },
  ]
}

export function lineName(item: OrderItem) {
  return item.peer_name || item.config_name || 'N/A'
}

export function canReview(order: Order) {
  return (
    order.status === 'pending' ||
    order.status === 'expired' ||
    order.status === 'failed'
  )
}
