import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import ErrorState from '@/components/shared/ErrorState'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import OrderTimeline from '@/components/shared/OrderTimeline'
import PriceTag from '@/components/shared/PriceTag'
import { cancelOrder } from '@/api/order.api'
import { getErrorMessage } from '@/api/errors'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { useOrderTracking } from '@/hooks/useOrderTracking'
import { toast } from '@/store/toast.store'
import { formatPrice } from '@/utils/format'
import DeliveryCodeCard from '@/modules/customer/components/DeliveryCodeCard'
import PaymentNotice from '@/modules/customer/components/PaymentNotice'

 <PaymentNotice order={order} />
        {order.orderType === 'DELIVERY' && order.status === 'READY' && <DeliveryCodeCard orderId={order.id} />}

function useNow(intervalMs) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

function headline(order) {
  switch (order.status) {
    case 'PENDING': return 'Waiting for the restaurant'
    case 'CONFIRMED': return 'Order confirmed'
    case 'PREPARING': return 'Being prepared'
    case 'READY':
      return { DINE_IN: 'Ready, on its way to your table', TAKEAWAY: 'Ready for pickup', DELIVERY: 'Ready, waiting for a driver' }[order.orderType]
    case 'SERVED': return 'Enjoy your meal'
    case 'PICKED_UP': return 'Picked up'
    case 'DELIVERED': return 'Delivered'
    case 'COMPLETED': return 'Completed'
    case 'CANCELLED': return 'Order cancelled'
    case 'REJECTED': return 'Order not accepted'
    default: return order.status
  }
}

function TrackingSkeleton() {
  return (
    <div role="status" aria-label="Loading your order" className="flex flex-col gap-5">
      <Skeleton className="h-4 w-1/3" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-64 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  )
}

export default function OrderTrackingPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const queryClient = useQueryClient()
  const now = useNow(30_000)
  const { order, canTry, guestPhone, isPending, isError, error, refetch, live, lastMessage, queryKey } =
    useOrderTracking(id, state?.order)
  const [confirming, setConfirming] = useState(false)

  const cancel = useMutation({
    mutationFn: () => cancelOrder(id, guestPhone),
    onSuccess: (updated) => {
      queryClient.setQueryData(queryKey, updated)
      setConfirming(false)
      toast.success('Your order has been cancelled.')
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  const justPlaced = Boolean(state?.order)

  let body
  if (!canTry || (isError && [403, 404].includes(error?.response?.status))) {
    body = (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-card p-6">
        <h2 className="text-2xl font-semibold">We can't show this order here</h2>
        <p className="text-muted">
          Orders placed as a guest can only be opened on the device that placed them, or with the order number and phone
          number you used.
        </p>
        <Link to="/track" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
          Find my order
        </Link>
      </div>
    )
  } else if (isError && !order) {
    body = <ErrorState error={error} onRetry={refetch} />
  } else if (isPending || !order) {
    body = <TrackingSkeleton />
  } else {
    const minutesLeft =
      order.estimatedReadyAt && ['CONFIRMED', 'PREPARING'].includes(order.status)
        ? Math.max(0, Math.ceil((new Date(order.estimatedReadyAt).getTime() - now) / 60000))
        : null
    const closed = ['CANCELLED', 'REJECTED'].includes(order.status)

    body = (
      <div className="flex flex-col gap-6">
        {justPlaced && (
          <p className="rounded-2xl bg-espresso px-5 py-3 text-cream">
            Thank you, your order has been placed.
          </p>
        )}
        <div>
          <p className="text-sm text-muted">
            Order <b className="text-ink">{order.orderNumber}</b> · {ORDER_TYPE_LABELS[order.orderType]}
            {order.tableId ? '' : ''}
          </p>
          <h1 className="mt-1 text-4xl font-semibold">{headline(order)}</h1>
          {minutesLeft !== null && (
            <p className="mt-2 text-lg">{minutesLeft === 0 ? 'Almost ready' : `Ready in about ${minutesLeft} min`}</p>
          )}
          <p className="mt-2 text-sm text-muted" aria-live="polite">
            {lastMessage ?? ''}
          </p>
        </div>

        {closed ? (
          <p className="rounded-2xl border border-line bg-card p-5">
            {order.status === 'REJECTED'
              ? "We couldn't accept this order. If you paid online, the restaurant will refund you."
              : 'This order was cancelled.'}
          </p>
        ) : (
          <OrderTimeline status={order.status} orderType={order.orderType} />
        )}

        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between">
            <OrderStatusBadge status={order.status} />
            <span className="text-xs text-muted">{live ? 'Live updates on' : 'Checking for updates'}</span>
          </div>
          <ul className="flex flex-col gap-2">
            {order.items.map((item) => (
              <li key={`${item.menuItemId}-${item.notes ?? ''}`} className="flex justify-between gap-4">
                <span>
                  {item.quantity} × {item.menuItemName}
                  {item.notes && <span className="block text-sm text-muted">{item.notes}</span>}
                </span>
                <span>{formatPrice(item.subtotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line pt-3 text-lg">
            <span className="font-bold">Total</span>
            <PriceTag amount={order.totalAmount} className="text-2xl" />
          </div>
          {order.orderType === 'DELIVERY' && order.deliveryAddress && (
            <p className="text-sm text-muted">Delivering to: {order.deliveryAddress}</p>
          )}
        </section>

        {order.status === 'PENDING' && (
          <div className="flex flex-col items-start gap-3">
            {confirming ? (
              <>
                <p className="font-bold">Cancel this order?</p>
                <div className="flex gap-3">
                  <Button loading={cancel.isPending} onClick={() => cancel.mutate()}>
                    Yes, cancel it
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirming(false)}>
                    Keep my order
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="ghost" onClick={() => setConfirming(true)}>
                Cancel order
              </Button>
            )}
            <p className="text-sm text-muted">You can cancel until the restaurant confirms your order.</p>
          </div>
        )}
      </div>
    )
  }

   Order <b className="text-ink">{order.orderNumber}</b> · {ORDER_TYPE_LABELS[order.orderType]}
            {order.tableNumber ? ` · Table ${order.tableNumber}` : ''}

  return <main className="mx-auto max-w-2xl px-5 pb-10 pt-8">{body}</main>

          {user &&
          order.customerId != null &&
          String(order.customerId) === String(user.id) &&
          ['SERVED', 'PICKED_UP', 'DELIVERED', 'COMPLETED'].includes(order.status) && (
            <Link
              to={`/orders/${order.id}/review`}
              className="inline-flex min-h-12 items-center self-start rounded-full border-2 border-ink px-7 font-bold hover:bg-ink/5"
            >
              Rate your meal
            </Link>
          )}
}