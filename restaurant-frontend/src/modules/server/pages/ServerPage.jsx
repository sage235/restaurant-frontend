import ErrorState from '@/components/shared/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import StaffLayout from '@/components/layout/StaffLayout'
import ServerOrderCard from '@/modules/server/components/ServerOrderCard'
import { useServerBoard } from '@/hooks/useServerBoard'
import { formatPrice } from '@/utils/format'

function Section({ title, count, empty, children }) {
  return (
    <section className="flex flex-col gap-3.5">
      <div className="flex items-baseline justify-between">
        <h2 className="text-2xl font-semibold">{title}</h2>
        <span className="text-muted">{count === 0 ? 'None' : count}</span>
      </div>
      {count === 0 ? (
        <p className="rounded-2xl border border-line px-4 py-8 text-center text-muted">{empty}</p>
      ) : (
        children
      )}
    </section>
  )
}

export default function ServerPage() {
  const board = useServerBoard()
  const { busyId } = board

  return (
    <StaffLayout title="Service" live={board.live}>
      <main className="p-6">
        {board.isLoading ? (
          <div role="status" aria-label="Loading orders" className="grid gap-6 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex flex-col gap-3.5">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-44 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : board.error ? (
          <ErrorState error={board.error} onRetry={board.refetchAll} />
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-3">
            <Section title="Ready to serve" count={board.toServe.length} empty="No meals waiting for a table">
              {board.toServe.map((order) => (
                <ServerOrderCard
                  key={order.id}
                  order={order}
                  actionLabel="Served at the table"
                  busy={busyId === order.id}
                  onAction={() => board.serve(order.id)}
                />
              ))}
            </Section>

            <Section title="Ready for pickup" count={board.toHandOver.length} empty="No takeaway orders waiting">
              {board.toHandOver.map((order) => (
                <ServerOrderCard
                  key={order.id}
                  order={order}
                  actionLabel="Handed to the customer"
                  busy={busyId === order.id}
                  onAction={() => board.pickUp(order.id)}
                />
              ))}
            </Section>

            <Section title="Waiting for payment" count={board.awaitingPayment.length} empty="Everything is paid">
              {board.awaitingPayment.map((order) => (
                <ServerOrderCard
                  key={order.id}
                  order={order}
                  actionLabel={`Record ${formatPrice(order.totalAmount)} received`}
                  confirmText={`Did the customer pay ${formatPrice(order.totalAmount)}?`}
                  busy={busyId === order.id}
                  onAction={() => board.recordCash(order.id)}
                />
              ))}
            </Section>
          </div>
        )}
      </main>
    </StaffLayout>
  )
}