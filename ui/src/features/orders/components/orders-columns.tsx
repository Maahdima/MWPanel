import { useState } from 'react'
import { ColumnDef } from '@tanstack/react-table'
import { IconAlertCircle } from '@tabler/icons-react'
import { Order } from '@/schema/order'
import { formatPanelDateTime } from '@/lib/format-date.ts'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge.tsx'
import { OrderDetailsDialog } from '@/features/orders/components/order-details-dialog.tsx'
import {
  formatCard,
  formatTomans,
  lineName,
  orderLines,
  orderStatusClass,
} from '@/features/orders/components/order-display.ts'
import { OrderRowActions } from '@/features/orders/components/order-row-actions.tsx'
import { DataTableColumnHeader } from '@/features/shared-components/table/data-table-column-header.tsx'

function formatWhen(unix?: number | null) {
  return formatPanelDateTime(unix)
}

function ConfigCell({ order }: Readonly<{ order: Order }>) {
  const [open, setOpen] = useState(false)
  const lines = orderLines(order)
  const extra = lines.length - 1
  const failed = Boolean(order.failure_reason)

  return (
    <>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='hover:bg-muted/70 -mx-1 flex max-w-56 items-center gap-1.5 rounded-md px-1 py-0.5 text-left'
        title='View order details'
      >
        <span className='truncate'>{lineName(lines[0])}</span>
        {extra > 0 ? (
          <Badge variant='secondary' className='px-1.5'>
            +{extra}
          </Badge>
        ) : null}
        {failed ? (
          <IconAlertCircle className='text-destructive size-3.5 shrink-0' />
        ) : null}
      </button>
      <OrderDetailsDialog order={order} open={open} onOpenChange={setOpen} />
    </>
  )
}

export const ordersColumns: ColumnDef<Order>[] = [
  {
    id: 'name',
    accessorFn: (order) =>
      [
        order.tracking_code,
        order.config_name,
        order.username,
        order.payer_card,
        order.plan_name,
        order.plan_title,
        order.chat_id,
        order.peer_name,
        order.failure_reason,
        ...orderLines(order).flatMap((item) => [
          item.config_name,
          item.peer_name,
          item.plan_title,
        ]),
      ]
        .filter(Boolean)
        .join(' '),
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Config' />
    ),
    cell: ({ row }) => <ConfigCell order={row.original} />,
    meta: { className: cn('pl-3') },
  },
  {
    accessorKey: 'tracking_code',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Tracking' />
    ),
    cell: ({ row }) => (
      <div className='font-mono text-nowrap'>
        {row.original.tracking_code || 'N/A'}
      </div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'kind',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Kind' />
    ),
    cell: ({ row }) => <div className='capitalize'>{row.original.kind}</div>,
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'plan_title',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Plan' />
    ),
    cell: ({ row }) => (
      <div className='font-iranyekan max-w-40 truncate' dir='auto'>
        {row.original.plan_name || row.original.plan_title || '—'}
      </div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'amount_tomans',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Amount' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>
        {formatTomans(row.original.amount_tomans)}
      </div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'payer_card',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Payer card' />
    ),
    cell: ({ row }) => (
      <div className='font-mono text-nowrap'>
        {formatCard(row.original.payer_card)}
      </div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'status',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Status' />
    ),
    cell: ({ row }) => (
      <div className='flex items-center gap-1'>
        <Badge
          className={orderStatusClass[row.original.status] ?? ''}
          variant='outline'
        >
          {row.original.status}
        </Badge>
        {row.original.manual ? <Badge variant='outline'>Manual</Badge> : null}
      </div>
    ),
    filterFn: (row, columnId, filterValue: string[]) =>
      filterValue.includes(row.getValue(columnId) as string),
    meta: { className: cn('border-l border-r') },
    enableHiding: false,
  },
  {
    accessorKey: 'username',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Telegram' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>
        {row.original.username
          ? `@${row.original.username}`
          : row.original.chat_id}
      </div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'created_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Created' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>{formatWhen(row.original.created_at)}</div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'paid_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Paid' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>{formatWhen(row.original.paid_at)}</div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'expires_at',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Pay until' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>{formatWhen(row.original.expires_at)}</div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    accessorKey: 'peer_expire',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title='Config expiry' />
    ),
    cell: ({ row }) => (
      <div className='text-nowrap'>{row.original.peer_expire || 'N/A'}</div>
    ),
    meta: { className: cn('border-l border-r') },
  },
  {
    id: 'actions',
    cell: ({ row }) => <OrderRowActions order={row.original} />,
  },
]
