import { useState } from 'react'
import ErrorState from '@/components/shared/ErrorState'
import StaffLayout from '@/components/layout/StaffLayout'
import OrderColumn from '@/modules/kitchen/components/OrderColumn'
import OrderTicket from '@/modules/kitchen/components/OrderTicket'
import ReportShortageModal from '@/modules/kitchen/components/ReportShortageModal'
import { useKitchenBoard } from '@/hooks/useKitchenBoard'
import { useNow } from '@/hooks/useNow'

function BoardSkeleton() {
  const block = 'animate-pulse rounded-2xl bg-espresso-card'
  return (
    <div role="status" aria-label="Loading orders" className="grid gap-6 md:grid-cols-3">
      {[0, 1, 2].map((col) => (
        <div key={col} className="flex flex-col gap-3.5">
          <div className={`${block} h-8 w-1/2`} />
          <div className={`${block} h-40`} />
          <div className={`${block} h-40`} />
        </div>
      ))}
    </div>
  )
}

export default function KitchenBoardPage() {
  const board = useKitchenBoard()
  const now = useNow(15_000)
  const [shortageOpen, setShortageOpen] = useState(false)
  const { columns, busyId } = board

  return (
    <StaffLayout
      title="Kitchen"
      dark
      live={board.live}
      actions={
        <button
          onClick={() => setShortageOpen(true)}
          className="min-h-11 rounded-xl border-2 border-saffron px-4 font-bold text-saffron transition-colors hover:bg-saffron/10"
        >
          Report a shortage
        </button>
      }
    >
      <main className="p-6">
        {board.isLoading ? (
          <BoardSkeleton />
        ) : board.error ? (
          <ErrorState error={board.error} onRetry={board.refetchAll} />
        ) : (
          <div className="grid items-start gap-6 md:grid-cols-3">
            <OrderColumn title="New" count={columns.CONFIRMED.length}>
              {columns.CONFIRMED.map((order) => (
                <OrderTicket
                  key={order.id}
                  order={order}
                  now={now}
                  actionLabel="Start preparing"
                  busy={busyId === order.id}
                  onAction={() => board.startPreparing(order.id)}
                />
              ))}
            </OrderColumn>
            <OrderColumn title="Preparing" count={columns.PREPARING.length}>
              {columns.PREPARING.map((order) => (
                <OrderTicket
                  key={order.id}
                  order={order}
                  now={now}
                  actionLabel="Mark ready"
                  busy={busyId === order.id}
                  onAction={() => board.markReady(order.id)}
                />
              ))}
            </OrderColumn>
            <OrderColumn title="Ready" count={columns.READY.length}>
              {columns.READY.map((order) => (
                <OrderTicket key={order.id} order={order} now={now} />
              ))}
            </OrderColumn>
          </div>
        )}
      </main>
      <ReportShortageModal open={shortageOpen} onClose={() => setShortageOpen(false)} />
    </StaffLayout>
  )
}