import { useState } from 'react'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import ManagerOrderCard from '@/modules/manager/components/ManagerOrderCard'
import { actionsFor } from '@/modules/manager/orderActions'
import { useOrderActions } from '@/hooks/useOrderActions'
import { useOrdersByStatus } from '@/hooks/useOrdersByStatus'

const TABS = [
  ['PENDING', 'Pending'], ['CONFIRMED', 'Confirmed'], ['PREPARING', 'Preparing'], ['READY', 'Ready'],
  ['SERVED', 'Served'], ['PICKED_UP', 'Picked up'], ['DELIVERED', 'Delivered'],
  ['COMPLETED', 'Completed'], ['CANCELLED', 'Cancelled'], ['REJECTED', 'Rejected'],
]
const LIMIT = 50

export default function OrdersPage() {
  const [status, setStatus] = useState('SERVED')
  const [search, setSearch] = useState('')
  const query = useOrdersByStatus(status)
  const api = useOrderActions()

  const term = search.trim().toLowerCase()
  const all = [...(query.data ?? [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter(
      (o) =>
        !term ||
        o.orderNumber.toLowerCase().includes(term) ||
        (o.contactName ?? '').toLowerCase().includes(term) ||
        (o.contactPhone ?? '').includes(term),
    )
  const orders = all.slice(0, LIMIT)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-6 md:p-8">
      <h1 className="text-4xl font-semibold">Orders</h1>

      <div role="tablist" aria-label="Order status" className="flex flex-wrap gap-2">
        {TABS.map(([value, label]) => (
          <button
            key={value}
            role="tab"
            aria-selected={status === value}
            onClick={() => setStatus(value)}
            className={`min-h-11 rounded-full px-4 text-sm font-bold ${status === value ? 'bg-paprika text-white' : 'border border-ink/30 hover:border-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <label htmlFor="order-search" className="sr-only">
        Search orders
      </label>
      <input
        id="order-search"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search by order number, name or phone"
        className="min-h-12 rounded-xl border-2 border-line bg-card px-4 outline-none focus:border-paprika"
      />

      {query.isPending ? (
        <div role="status" aria-label="Loading orders" className="flex flex-col gap-3">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders here" text={term ? 'Nothing matches your search.' : 'Orders with this status will appear here.'} />
      ) : (
        <>
          {orders.map((order) => (
            <ManagerOrderCard key={order.id} order={order} actions={actionsFor(order, api)} busy={api.busyId === order.id} />
          ))}
          {all.length > LIMIT && <p className="text-center text-sm text-muted">Showing the {LIMIT} most recent of {all.length}.</p>}
        </>
      )}
    </main>
  )
}