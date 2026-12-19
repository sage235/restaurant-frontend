import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import Skeleton from '@/components/ui/Skeleton'
import StaffLayout from '@/components/layout/StaffLayout'
import DeliveryCard from '@/modules/driver/components/DeliveryCard'
import { useDriverBoard } from '@/hooks/useDriverBoard'

export default function DriverPage() {
  const board = useDriverBoard()

  return (
    <StaffLayout title="Deliveries" live={board.live}>
      <main className="mx-auto flex max-w-2xl flex-col gap-8 p-5">
        {board.isLoading ? (
          <div role="status" aria-label="Loading deliveries" className="flex flex-col gap-4">
            <Skeleton className="h-8 w-1/3" />
            <Skeleton className="h-56 rounded-2xl" />
          </div>
        ) : board.error ? (
          <ErrorState error={board.error} onRetry={board.refetch} />
        ) : (
          <>
            <section className="flex flex-col gap-4">
              <h2 className="text-2xl font-semibold">To deliver</h2>
              {board.active.length === 0 ? (
                <EmptyState title="No deliveries right now" text="You'll be notified when a delivery is assigned to you." />
              ) : (
                board.active.map((delivery) => (
                  <DeliveryCard
                    key={delivery.id}
                    delivery={delivery}
                    order={board.ordersById[delivery.orderId]}
                    onAccept={board.accept}
                    accepting={board.acceptingId === delivery.id}
                    onConfirm={board.confirm}
                    confirming={board.confirmingId === delivery.id}
                  />
                ))
              )}
            </section>

            {board.done.length > 0 && (
              <section className="flex flex-col gap-4">
                <h2 className="text-2xl font-semibold">Delivered recently</h2>
                {board.done.map((delivery) => (
                  <DeliveryCard key={delivery.id} delivery={delivery} order={board.ordersById[delivery.orderId]} />
                ))}
              </section>
            )}
          </>
        )}
      </main>
    </StaffLayout>
  )
}