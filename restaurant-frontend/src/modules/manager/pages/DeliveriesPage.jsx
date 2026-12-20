import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import AssignDriverModal from '@/modules/manager/components/AssignDriverModal'
import { listAllDeliveries } from '@/api/delivery.api'
import { useOrdersByStatus } from '@/hooks/useOrdersByStatus'
import { formatDateTime } from '@/utils/format'

export default function DeliveriesPage() {
  const ready = useOrdersByStatus('READY')
  const deliveriesQuery = useQuery({ queryKey: ['deliveries', 'all'], queryFn: listAllDeliveries, refetchInterval: 20_000, retry: 1 })
  const [assigning, setAssigning] = useState(null)

  const deliveries = deliveriesQuery.data ?? []
  const assigned = new Set(deliveries.map((d) => d.orderId))
  const needsDriver = (ready.data ?? []).filter((o) => o.orderType === 'DELIVERY' && !assigned.has(o.id))
  const onTheRoad = deliveries.filter((d) => d.status !== 'DELIVERED')
  const delivered = deliveries.filter((d) => d.status === 'DELIVERED').slice(0, 8)

  const loading = ready.isPending || deliveriesQuery.isPending
  const failed = (ready.isError && !ready.data) || (deliveriesQuery.isError && !deliveriesQuery.data)

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 p-6 md:p-8">
      <h1 className="text-4xl font-semibold">Deliveries</h1>

      {loading ? (
        <div role="status" aria-label="Loading deliveries" className="flex flex-col gap-3">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
      ) : failed ? (
        <ErrorState error={ready.error ?? deliveriesQuery.error} onRetry={() => { ready.refetch(); deliveriesQuery.refetch() }} />
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-semibold">Needs a driver</h2>
            {needsDriver.length === 0 ? (
              <EmptyState title="No orders waiting for a driver" text="Delivery orders appear here once the kitchen marks them ready." />
            ) : (
              needsDriver.map((o) => (
                <article key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
                  <div>
                    <b className="text-lg">{o.orderNumber}</b>
                    <p>{o.deliveryAddress}</p>
                    <p className="text-sm text-muted">
                      {o.contactName} · {o.paymentStatus === 'PAID' ? 'Paid online' : 'Not paid online'}
                    </p>
                  </div>
                  <Button onClick={() => setAssigning(o)}>Assign driver</Button>
                </article>
              ))
            )}
          </section>

          <section className="flex flex-col gap-3">
            <h2 className="text-2xl font-semibold">On the road</h2>
            {onTheRoad.length === 0 ? (
              <p className="text-muted">No deliveries in progress.</p>
            ) : (
              onTheRoad.map((d) => (
                <article key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
                  <div>
                    <b>{d.orderNumber}</b>
                    <p>{d.deliveryAddress}</p>
                    <p className="text-sm text-muted">
                      {d.driverName ?? 'Driver'} · assigned {formatDateTime(d.assignedAt)}
                    </p>
                  </div>
                  <Badge tone={d.status === 'ACCEPTED' ? 'neutral' : 'warm'}>{d.status === 'ACCEPTED' ? 'Driver accepted' : 'Waiting for the driver'}</Badge>
                </article>
              ))
            )}
          </section>

          {delivered.length > 0 && (
            <section className="flex flex-col gap-3">
              <h2 className="text-2xl font-semibold">Delivered recently</h2>
              {delivered.map((d) => (
                <article key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
                  <div>
                    <b>{d.orderNumber}</b>
                    <p className="text-sm text-muted">
                      {d.driverName ?? 'Driver'} · {d.deliveredAt ? formatDateTime(d.deliveredAt) : ''}
                    </p>
                  </div>
                  <Badge tone="good">Delivered</Badge>
                </article>
              ))}
            </section>
          )}
        </>
      )}

      <AssignDriverModal order={assigning} deliveries={deliveries} onClose={() => setAssigning(null)} />
    </main>
  )
}