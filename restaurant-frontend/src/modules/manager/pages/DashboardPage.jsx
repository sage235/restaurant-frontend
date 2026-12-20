import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import PriceTag from '@/components/shared/PriceTag'
import KpiCard from '@/modules/manager/components/KpiCard'
import PopularItemsChart from '@/modules/manager/components/PopularItemsChart'
import { getKitchenPerformance, getPopularItems, getRevenue } from '@/api/analytics.api'
import { useMenuItems } from '@/hooks/useMenu'
import { useOrderActions } from '@/hooks/useOrderActions'
import { useOrderCount, useOrdersByStatus } from '@/hooks/useOrdersByStatus'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { RANGES, rangeDates } from '@/utils/dates'
import { formatPrice } from '@/utils/format'

export default function DashboardPage() {
  const [range, setRange] = useState('today')
  const { from, to } = rangeDates(range)

  const revenue = useQuery({ queryKey: ['analytics', 'revenue', from, to], queryFn: () => getRevenue(from, to), refetchInterval: 60_000 })
  const kitchen = useQuery({ queryKey: ['analytics', 'kitchen', from, to], queryFn: () => getKitchenPerformance(from, to), refetchInterval: 60_000 })
  const popular = useQuery({ queryKey: ['analytics', 'popular'], queryFn: () => getPopularItems(5), staleTime: 60_000 })
  const pending = useOrdersByStatus('PENDING')
  const active = useOrderCount(['PENDING', 'CONFIRMED', 'PREPARING', 'READY'])
  const menu = useMenuItems()
  const actions = useOrderActions()

  const waiting = [...(pending.data ?? [])].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
  const outOfStock = (menu.data ?? []).filter((i) => !i.available)
  const avg = kitchen.data?.avgPrepTimeMinutes

  return (
    <main className="flex flex-col gap-6 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">{RANGES[range].label}</h1>
        <div role="group" aria-label="Time range" className="flex gap-2">
          {Object.entries(RANGES).map(([key, r]) => (
            <button
              key={key}
              onClick={() => setRange(key)}
              aria-pressed={range === key}
              className={`min-h-11 rounded-full px-4 text-sm font-bold ${range === key ? 'bg-ink text-cream' : 'border border-ink/30 hover:border-ink'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Revenue" value={formatPrice(revenue.data?.totalRevenue ?? 0)} note="Paid orders" loading={revenue.isPending} failed={revenue.isError} />
        <KpiCard label="Paid orders" value={revenue.data?.paidOrderCount} note={`In ${RANGES[range].label.toLowerCase()}`} loading={revenue.isPending} failed={revenue.isError} />
        <KpiCard label="Active orders" value={active.total} note={`${pending.data?.length ?? 0} awaiting approval`} loading={active.isLoading} />
        <KpiCard
          label="Average prep time"
          value={avg == null ? 'No data' : `${avg.toFixed(1)} min`}
          note={`${kitchen.data?.delayedOrdersCount ?? 0} ran late`}
          loading={kitchen.isPending}
          failed={kitchen.isError}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-line bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Waiting for your approval</h2>
            <Link to="/manager/pending" className="min-h-11 content-center text-sm font-bold text-paprika underline">
              See all
            </Link>
          </div>
          {waiting.length === 0 ? (
            <p className="py-8 text-center text-muted">Nothing is waiting for you.</p>
          ) : (
            <ul>
              {waiting.slice(0, 3).map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                  <div>
                    <b>{o.orderNumber}</b>{' '}
                    <span className="rounded-full bg-line px-2.5 py-0.5 text-xs font-bold">{ORDER_TYPE_LABELS[o.orderType]}</span>
                    <p className="text-sm text-muted">
                      <PriceTag amount={o.totalAmount} className="font-normal" /> · {o.paymentStatus === 'PAID' ? 'Paid online' : 'Not paid yet'}
                    </p>
                  </div>
                  <Button className="px-5" disabled={actions.busyId === o.id} onClick={() => actions.confirm(o.id)}>
                    Confirm
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-4">
          <section className="rounded-2xl border border-line bg-card p-5">
            <h2 className="mb-1 text-2xl font-semibold">Most ordered</h2>
            <p className="mb-4 text-sm text-muted">All time, by quantity</p>
            {popular.isPending ? (
              <p className="text-muted">Loading…</p>
            ) : popular.isError ? (
              <p className="text-muted">Couldn't load.</p>
            ) : popular.data.length === 0 ? (
              <p className="text-muted">No orders yet.</p>
            ) : (
              <PopularItemsChart items={popular.data} />
            )}
          </section>
          <section className="rounded-2xl border border-line bg-card p-5">
            <h2 className="mb-2 text-2xl font-semibold">Out of stock</h2>
            {outOfStock.length === 0 ? (
              <p className="text-muted">Everything is available.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {outOfStock.map((i) => (
                  <li key={i.id}>
                    <b>{i.name}</b>
                    {i.unavailableReason && <span className="block text-sm text-muted">{i.unavailableReason}</span>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}