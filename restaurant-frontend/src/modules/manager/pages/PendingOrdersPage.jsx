import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import ManagerOrderCard from '@/modules/manager/components/ManagerOrderCard'
import { actionsFor } from '@/modules/manager/orderActions'
import { useOrderActions } from '@/hooks/useOrderActions'
import { useOrdersByStatus } from '@/hooks/useOrdersByStatus'

export default function PendingOrdersPage() {
  const query = useOrdersByStatus('PENDING')
  const api = useOrderActions()
  const orders = [...(query.data ?? [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 p-6 md:p-8">
      <h1 className="text-4xl font-semibold">Pending orders</h1>
      <p className="text-muted">Takeaway and delivery orders wait here until you confirm or reject them. Oldest first.</p>

      {query.isPending ? (
        <div role="status" aria-label="Loading orders" className="flex flex-col gap-3">
          <Skeleton className="h-48 rounded-2xl" />
          <Skeleton className="h-48 rounded-2xl" />
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : orders.length === 0 ? (
        <EmptyState title="All caught up" text="New takeaway and delivery orders will appear here." />
      ) : (
        orders.map((order) => (
          <ManagerOrderCard key={order.id} order={order} actions={actionsFor(order, api)} busy={api.busyId === order.id} />
        ))
      )}
    </main>
  )
}