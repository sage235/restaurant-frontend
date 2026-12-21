import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import PriceTag from '@/components/shared/PriceTag'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { useMyOrders } from '@/hooks/useOrders'
import { formatDateTime } from '@/utils/format'

const FINISHED = ['SERVED', 'PICKED_UP', 'DELIVERED', 'COMPLETED', 'CANCELLED', 'REJECTED']
const REVIEWABLE = ['SERVED', 'PICKED_UP', 'DELIVERED', 'COMPLETED']
const PAGE = 15

function summary(order) {
  const names = order.items.slice(0, 3).map((i) => `${i.quantity} × ${i.menuItemName}`).join(', ')
  return order.items.length > 3 ? `${names} and ${order.items.length - 3} more` : names
}

function OrderRow({ order }) {
  const active = !FINISHED.includes(order.status)
  return (
    <li className="flex flex-col gap-2.5 rounded-2xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <b className="text-lg">{order.orderNumber}</b>
          <span className="ml-2 text-sm text-muted">{formatDateTime(order.createdAt)}</span>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <p className="text-sm text-muted">
        {ORDER_TYPE_LABELS[order.orderType]}
        {order.tableNumber ? ` · Table ${order.tableNumber}` : ''} · {summary(order)}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PriceTag amount={order.totalAmount} className="text-lg" />
        <div className="flex flex-wrap gap-2">
          {REVIEWABLE.includes(order.status) && (
            <Link to={`/orders/${order.id}/review`} className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 text-sm font-bold hover:bg-ink/5">
              Rate your meal
            </Link>
          )}
          <Link
            to={`/orders/${order.id}`}
            className="inline-flex min-h-11 items-center rounded-full bg-paprika px-5 text-sm font-bold text-white hover:bg-paprika-dark"
          >
            {active ? 'Track' : 'View'}
          </Link>
        </div>
      </div>
    </li>
  )
}

export default function OrderHistoryPage() {
  const { data, isPending, isError, error, refetch } = useMyOrders()
  const [shown, setShown] = useState(PAGE)

  const orders = data ?? [] // the backend already sends them newest first
  const inProgress = orders.filter((o) => !FINISHED.includes(o.status))
  const past = orders.filter((o) => FINISHED.includes(o.status))

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 px-5 pb-10 pt-8">
      <h1 className="text-4xl font-semibold">My orders</h1>

      {isPending ? (
        <div role="status" aria-label="Loading your orders" className="flex flex-col gap-3">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      ) : isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders yet" text="Your orders will appear here once you place one while signed in.">
          <Link to="/menu" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
            Browse the menu
          </Link>
        </EmptyState>
      ) : (
        <>
          {inProgress.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-2xl font-semibold">In progress</h2>
              <ul className="flex flex-col gap-3">
                {inProgress.map((o) => (
                  <OrderRow key={o.id} order={o} />
                ))}
              </ul>
            </section>
          )}
          {past.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-2xl font-semibold">Past orders</h2>
              <ul className="flex flex-col gap-3">
                {past.slice(0, shown).map((o) => (
                  <OrderRow key={o.id} order={o} />
                ))}
              </ul>
              {past.length > shown && (
                <Button variant="ghost" className="self-center" onClick={() => setShown((n) => n + PAGE)}>
                  Show more
                </Button>
              )}
            </section>
          )}
        </>
      )}
    </main>
  )
}