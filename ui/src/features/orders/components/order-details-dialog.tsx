import { IconAlertCircle } from '@tabler/icons-react'
import { Order } from '@/schema/order'
import { formatPanelDateTime } from '@/lib/format-date.ts'
import { Badge } from '@/components/ui/badge.tsx'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import {
  formatCard,
  formatTomans,
  lineName,
  orderLines,
  orderStatusClass,
} from '@/features/orders/components/order-display.ts'

export function OrderDetailsDialog({
  order,
  open,
  onOpenChange,
}: Readonly<{
  order: Order
  open: boolean
  onOpenChange: (open: boolean) => void
}>) {
  const lines = orderLines(order)
  const telegram = order.username ? `@${order.username}` : order.chat_id || '—'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle className='flex flex-wrap items-center gap-2 pr-2'>
            <span className='font-mono'>{order.tracking_code || 'Order'}</span>
            <Badge
              className={orderStatusClass[order.status] ?? ''}
              variant='outline'
            >
              {order.status}
            </Badge>
            {order.manual ? <Badge variant='outline'>Manual</Badge> : null}
          </DialogTitle>
          <DialogDescription>
            {lines.length === 1 ? '1 config' : `${lines.length} configs`} ·{' '}
            {telegram}
          </DialogDescription>
        </DialogHeader>
        <DialogBody className='space-y-4 pb-5'>
          <dl className='grid grid-cols-2 gap-x-4 gap-y-3 text-sm'>
            <Field label='Amount' value={formatTomans(order.amount_tomans)} />
            <Field label='Kind' value={order.kind} capitalize />
            <Field
              label='Payer card'
              value={formatCard(order.payer_card)}
              mono
            />
            <Field
              label='Plan'
              value={order.plan_name || order.plan_title || '—'}
            />
            <Field
              label='Created'
              value={formatPanelDateTime(order.created_at)}
            />
            <Field label='Paid' value={formatPanelDateTime(order.paid_at)} />
            <Field
              label='Pay until'
              value={formatPanelDateTime(order.expires_at)}
            />
            <Field label='Config expiry' value={order.peer_expire || 'N/A'} />
          </dl>

          <div className='space-y-2'>
            <h3 className='text-muted-foreground text-xs font-medium tracking-wide uppercase'>
              Configs
            </h3>
            <ul className='space-y-2'>
              {lines.map((item, index) => (
                <li
                  key={`${item.config_name}-${index}`}
                  className='rounded-xl border px-3.5 py-3'
                >
                  <div className='flex items-start justify-between gap-3'>
                    <div className='min-w-0'>
                      <div className='truncate font-medium'>
                        {lineName(item)}
                      </div>
                      <div
                        className='text-muted-foreground font-iranyekan truncate text-sm'
                        dir='auto'
                      >
                        {item.plan_title || '—'}
                      </div>
                    </div>
                    <Badge variant='outline' className='capitalize'>
                      {item.kind}
                    </Badge>
                  </div>
                  <div className='text-muted-foreground mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs'>
                    <span>
                      {item.traffic_gb} GB · {item.duration_days} days
                    </span>
                    <span className='text-foreground font-medium'>
                      {formatTomans(item.amount_tomans)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {order.failure_reason ? (
            <div className='border-destructive/30 bg-destructive/5 flex gap-2.5 rounded-xl border px-3.5 py-3 text-sm'>
              <IconAlertCircle className='text-destructive mt-0.5 size-4 shrink-0' />
              <div className='min-w-0'>
                <div className='text-destructive font-medium'>Failure</div>
                <p className='text-foreground/90 mt-1 wrap-break-word whitespace-pre-wrap'>
                  {order.failure_reason}
                </p>
              </div>
            </div>
          ) : null}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}

function Field({
  label,
  value,
  mono,
  capitalize,
}: Readonly<{
  label: string
  value: string
  mono?: boolean
  capitalize?: boolean
}>) {
  return (
    <div className='min-w-0'>
      <dt className='text-muted-foreground text-xs'>{label}</dt>
      <dd
        className={`truncate font-medium ${mono ? 'font-mono' : ''} ${capitalize ? 'capitalize' : ''}`}
        dir='auto'
        title={value}
      >
        {value}
      </dd>
    </div>
  )
}
