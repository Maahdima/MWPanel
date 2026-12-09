import { IconCalendarStats, IconCash } from '@tabler/icons-react'
import { Order } from '@/schema/order'
import { HighlightStatsCard } from '@/features/dashboard/components/highlight-stats-card.tsx'
import { formatTomans } from '@/features/orders/components/order-display.ts'

function paidAmounts(orders: Order[] | undefined) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  let total = 0
  let monthly = 0

  for (const order of orders ?? []) {
    if (order.status !== 'paid') continue
    total += order.amount_tomans
    if (!order.paid_at) continue
    const paid = new Date(order.paid_at * 1000)
    if (paid.getFullYear() === year && paid.getMonth() === month) {
      monthly += order.amount_tomans
    }
  }

  return { total, monthly }
}

type OrdersSummaryProps = {
  orders: Order[] | undefined
  isLoading: boolean
}

export function OrdersSummary({ orders, isLoading }: OrdersSummaryProps) {
  const { total, monthly } = paidAmounts(orders)

  return (
    <div className='mb-4 grid gap-4 sm:grid-cols-2'>
      <HighlightStatsCard
        title='Total Paid'
        icon={<IconCash />}
        value={formatTomans(total)}
        isLoading={isLoading}
      />
      <HighlightStatsCard
        title='Paid This Month'
        icon={<IconCalendarStats />}
        value={formatTomans(monthly)}
        isLoading={isLoading}
      />
    </div>
  )
}
