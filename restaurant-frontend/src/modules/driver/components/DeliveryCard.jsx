import { useState } from 'react'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import OtpInput from '@/components/ui/OtpInput'
import Skeleton from '@/components/ui/Skeleton'
import PriceTag from '@/components/shared/PriceTag'
import { getErrorMessage } from '@/api/errors'

const STATUS = {
  ASSIGNED: { label: 'New delivery', tone: 'warm' },
  ACCEPTED: { label: 'Accepted', tone: 'neutral' },
  DELIVERED: { label: 'Delivered', tone: 'good' },
}

export default function DeliveryCard({ delivery, order, onAccept, accepting, onConfirm, confirming }) {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const status = STATUS[delivery.status]
  const done = delivery.status === 'DELIVERED'

  function submitCode(event) {
    event.preventDefault()
    setError('')
    onConfirm(
      { id: delivery.id, code },
      {
        onError: (e) => {
          setCode('')
          setError(getErrorMessage(e))
        },
      },
    )
  }

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-line bg-card p-5">
      <div className="flex items-center justify-between gap-3">
        <b className="text-lg">{order?.orderNumber ?? `Order ${delivery.orderId}`}</b>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>

      {!order ? (
        <div role="status" aria-label="Loading delivery details" className="flex flex-col gap-2">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-3/4" />
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <p className="text-xl font-semibold">{order.contactName ?? 'Customer'}</p>
            {order.contactPhone && (
              <a href={`tel:${order.contactPhone}`} className="inline-flex min-h-11 items-center font-bold text-paprika underline">
                Call {order.contactPhone}
              </a>
            )}
            <p>{order.deliveryAddress}</p>
            {order.deliveryAddress && (
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.deliveryAddress)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center font-bold text-paprika underline"
              >
                Open in Maps
              </a>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span>
              {order.items.reduce((n, i) => n + i.quantity, 0)} items · <PriceTag amount={order.totalAmount} />
            </span>
            {order.paymentStatus === 'PAID' ? (
              <Badge tone="good">Paid online</Badge>
            ) : (
              <Badge tone="bad">Not paid online</Badge>
            )}
          </div>
        </>
      )}

      {delivery.status === 'ASSIGNED' && (
        <Button loading={accepting} onClick={() => onAccept(delivery.id)}>
          Accept delivery
        </Button>
      )}

      {delivery.status === 'ACCEPTED' && (
        <form onSubmit={submitCode} className="flex flex-col gap-3 rounded-xl bg-cream p-4">
          <label htmlFor={`code-${delivery.id}`} className="font-bold">
            Ask the customer for their 6-digit code
          </label>
          <OtpInput id={`code-${delivery.id}`} value={code} onChange={setCode} disabled={confirming} invalid={Boolean(error)} />
          {error && (
            <p role="alert" className="font-bold text-paprika">
              {error}
            </p>
          )}
          <Button type="submit" loading={confirming} disabled={code.length !== 6}>
            Confirm delivery
          </Button>
        </form>
      )}

      {done && delivery.deliveredAt && (
        <p className="text-sm text-muted">Delivered at {new Date(delivery.deliveredAt).toLocaleTimeString('en-GB', { timeStyle: 'short', timeZone: 'Africa/Kigali' })}</p>
      )}
    </article>
  )
}