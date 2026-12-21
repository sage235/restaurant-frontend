import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import { listActivity } from '@/api/activity.api'
import { listStaff } from '@/api/user.api'
import { RANGES, rangeDates } from '@/utils/dates'
import { formatDateTime } from '@/utils/format'

const TYPES = [
  ['', 'Everything'], ['ORDER', 'Orders'], ['PAYMENT', 'Payments'], ['DELIVERY', 'Deliveries'],
  ['MENU_ITEM', 'Dishes'], ['CATEGORY', 'Categories'], ['USER', 'Staff'],
]

const sentence = (action) => {
  const text = action.replace(/_/g, ' ').toLowerCase()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

function Details({ metadata }) {
  if (!metadata) return null
  let pretty = metadata
  try {
    pretty = JSON.stringify(JSON.parse(metadata), null, 2)
  } catch {
    // keep the raw text
  }
  return (
    <details className="mt-1 text-sm">
      <summary className="min-h-8 cursor-pointer font-bold text-paprika">Details</summary>
      <pre className="mt-1 overflow-x-auto rounded-lg bg-cream p-3 text-xs">{pretty}</pre>
    </details>
  )
}

export default function ActivityLogPage() {
  const [entityType, setEntityType] = useState('')
  const [range, setRange] = useState('week')
  const [page, setPage] = useState(0)
  const { from, to } = rangeDates(range)

  const staff = useQuery({ queryKey: ['staff'], queryFn: listStaff, staleTime: 60_000 })
  const names = new Map((staff.data ?? []).map((p) => [p.id, p.fullName ?? p.phone]))
  const actor = (id) => (id == null ? 'Guest or system' : (names.get(id) ?? 'Customer account'))

  const query = useQuery({
    queryKey: ['activity', entityType, from, to, page],
    queryFn: () => listActivity({ entityType, from, to, page }),
    placeholderData: keepPreviousData,
    retry: 1,
  })

  const pick = (setter) => (value) => {
    setter(value)
    setPage(0)
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6 md:p-8">
      <h1 className="text-4xl font-semibold">Activity log</h1>

      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="activity-type">
          Type
        </label>
        <select
          id="activity-type"
          value={entityType}
          onChange={(e) => pick(setEntityType)(e.target.value)}
          className="min-h-11 rounded-xl border-2 border-line bg-card px-3 outline-none focus:border-paprika"
        >
          {TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <div role="group" aria-label="Time range" className="flex gap-2">
          {Object.entries(RANGES).map(([key, r]) => (
            <button
              key={key}
              onClick={() => pick(setRange)(key)}
              aria-pressed={range === key}
              className={`min-h-11 rounded-full px-4 text-sm font-bold ${range === key ? 'bg-ink text-cream' : 'border border-ink/30 hover:border-ink'}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {query.isPending ? (
        <div role="status" aria-label="Loading activity" className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.items.length === 0 ? (
        <EmptyState title="Nothing recorded" text="No activity matches these filters." />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5">
            {query.data.items.map((log) => (
              <li key={log.id} className="rounded-2xl border border-line bg-card px-5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <b>{sentence(log.action)}</b>
                  <span className="text-sm text-muted">{formatDateTime(log.createdAt)}</span>
                </div>
                <p className="text-sm text-muted">
                  {actor(log.actorId)} · {log.entityType.replace(/_/g, ' ').toLowerCase()} #{log.entityId}
                </p>
                <Details metadata={log.metadata} />
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3">
            <Button variant="ghost" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
              Newer
            </Button>
            <span className="text-sm text-muted">
              Page {query.data.page + 1} of {Math.max(query.data.totalPages, 1)} · {query.data.totalElements} entries
            </span>
            <Button variant="ghost" disabled={page + 1 >= query.data.totalPages} onClick={() => setPage((p) => p + 1)}>
              Older
            </Button>
          </div>
        </>
      )}
    </main>
  )
}

        <Select label="Type" hideLabel value={entityType} onChange={(e) => pick(setEntityType)(e.target.value)}>
          {TYPES.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>