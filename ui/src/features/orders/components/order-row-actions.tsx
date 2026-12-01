import { useState } from 'react'
import { DotsHorizontalIcon } from '@radix-ui/react-icons'
import { IconCheck, IconListDetails, IconX } from '@tabler/icons-react'
import { Order } from '@/schema/order'
import { toast } from 'sonner'
import { handleServerError } from '@/utils/handle-server-error.ts'
import { useAcceptOrderMutation } from '@/hooks/orders/useAcceptOrderMutation.ts'
import { useRejectOrderMutation } from '@/hooks/orders/useRejectOrderMutation.ts'
import { Button } from '@/components/ui/button.tsx'
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu.tsx'
import { OrderDetailsDialog } from '@/features/orders/components/order-details-dialog.tsx'
import {
  canReview,
  formatCard,
  formatTomans,
  lineName,
  orderLines,
} from '@/features/orders/components/order-display.ts'

export function OrderRowActions({ order }: Readonly<{ order: Order }>) {
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [acceptOpen, setAcceptOpen] = useState(false)
  const [rejectOpen, setRejectOpen] = useState(false)
  const accept = useAcceptOrderMutation()
  const reject = useRejectOrderMutation()
  const reviewable = canReview(order)

  const summary = [
    ['Tracking', order.tracking_code || '—'],
    ['Amount', formatTomans(order.amount_tomans)],
    ['Payer card', formatCard(order.payer_card)],
    ['Telegram', order.username ? `@${order.username}` : order.chat_id || '—'],
  ]

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            className='data-[state=open]:bg-muted flex h-8 w-8 p-0'
          >
            <DotsHorizontalIcon className='h-4 w-4' />
            <span className='sr-only'>Open menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align='end'>
          <DropdownMenuItem onClick={() => setDetailsOpen(true)}>
            Details
            <DropdownMenuShortcut>
              <IconListDetails size={16} />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
          {reviewable ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setAcceptOpen(true)}>
                Accept
                <DropdownMenuShortcut>
                  <IconCheck size={16} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => setRejectOpen(true)}
                className='text-red-500!'
              >
                Reject
                <DropdownMenuShortcut>
                  <IconX size={16} />
                </DropdownMenuShortcut>
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      <OrderDetailsDialog
        order={order}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />

      <Dialog open={acceptOpen} onOpenChange={setAcceptOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Accept payment</DialogTitle>
            <DialogDescription>
              The config is activated and the buyer gets a confirmation on
              Telegram.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className='space-y-4'>
            <Summary fields={summary} />
            <ReviewLines order={order} />
          </DialogBody>
          <DialogFooter>
            <Button
              variant='outline'
              type='button'
              disabled={accept.isPending}
              onClick={() => setAcceptOpen(false)}
            >
              Cancel
            </Button>
            <Button
              disabled={accept.isPending}
              onClick={() => {
                accept.mutate(order.id, {
                  onSuccess: () => {
                    toast.success('Payment accepted')
                    setAcceptOpen(false)
                  },
                  onError: (error) => handleServerError(error),
                })
              }}
            >
              Accept payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject payment</DialogTitle>
            <DialogDescription>
              The order is closed and the buyer is told the payment was not
              accepted. The config is not changed.
            </DialogDescription>
          </DialogHeader>
          <DialogBody className='space-y-4'>
            <Summary fields={summary} />
            <ReviewLines order={order} />
          </DialogBody>
          <DialogFooter>
            <Button
              variant='outline'
              type='button'
              disabled={reject.isPending}
              onClick={() => setRejectOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant='destructive'
              disabled={reject.isPending}
              onClick={() => {
                reject.mutate(order.id, {
                  onSuccess: () => {
                    toast.success('Payment rejected')
                    setRejectOpen(false)
                  },
                  onError: (error) => handleServerError(error),
                })
              }}
            >
              Reject payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

function Summary({ fields }: Readonly<{ fields: string[][] }>) {
  return (
    <dl className='grid grid-cols-2 gap-3 text-sm'>
      {fields.map(([label, value]) => (
        <div key={label} className='min-w-0'>
          <dt className='text-muted-foreground'>{label}</dt>
          <dd className='font-medium wrap-break-word'>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function ReviewLines({ order }: Readonly<{ order: Order }>) {
  const lines = orderLines(order)
  return (
    <ul className='space-y-1.5 text-sm'>
      {lines.map((item, index) => (
        <li
          key={`${item.config_name}-${index}`}
          className='flex items-center justify-between gap-3 rounded-lg border px-3 py-2'
        >
          <span className='min-w-0 truncate font-medium'>{lineName(item)}</span>
          <span className='text-muted-foreground shrink-0 capitalize'>
            {item.kind}
          </span>
        </li>
      ))}
    </ul>
  )
}
