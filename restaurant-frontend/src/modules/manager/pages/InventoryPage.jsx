import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Button from '@/components/ui/Button'
import Skeleton from '@/components/ui/Skeleton'
import EmptyState from '@/components/shared/EmptyState'
import ErrorState from '@/components/shared/ErrorState'
import ReportShortageModal from '@/modules/kitchen/components/ReportShortageModal'
import { listUnavailable, restockItem } from '@/api/inventory.api'
import { getErrorMessage } from '@/api/errors'
import { toast } from '@/store/toast.store'
import { formatDateTime, timeAgo } from '@/utils/format'

export default function InventoryPage() {
  const queryClient = useQueryClient()
  const [reporting, setReporting] = useState(false)
  const query = useQuery({ queryKey: ['inventory', 'unavailable'], queryFn: listUnavailable, refetchInterval: 30_000, retry: 1 })

  const restock = useMutation({
    mutationFn: restockItem,
    onSuccess: () => {
      toast.success('Back on the menu.')
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      queryClient.invalidateQueries({ queryKey: ['menu-items'] })
    },
    onError: (e) => toast.error(getErrorMessage(e)),
  })

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-5 p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-semibold">Inventory</h1>
        <Button onClick={() => setReporting(true)}>Report a shortage</Button>
      </div>
      <p className="text-muted">Dishes that customers currently can't order, and why. The kitchen can report and restock too.</p>

      {query.isPending ? (
        <div role="status" aria-label="Loading" className="flex flex-col gap-3">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-20 rounded-2xl" />
        </div>
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={query.refetch} />
      ) : query.data.length === 0 ? (
        <EmptyState title="Everything is available" text="Dishes marked as unavailable will be listed here." />
      ) : (
        <ul className="flex flex-col gap-3">
          {query.data.map((item) => (
            <li key={item.menuItemId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card p-5">
              <div>
                <b className="text-lg">{item.name}</b>
                <p>{item.reason ?? 'Hidden by a manager'}</p>
                {item.unavailableSince && (
                  <p className="text-sm text-muted" title={formatDateTime(item.unavailableSince)}>
                    Unavailable {timeAgo(item.unavailableSince)}
                  </p>
                )}
              </div>
              <Button variant="ghost" loading={restock.isPending && restock.variables === item.menuItemId} onClick={() => restock.mutate(item.menuItemId)}>
                Restock
              </Button>
            </li>
          ))}
        </ul>
      )}

      <ReportShortageModal open={reporting} onClose={() => setReporting(false)} />
    </main>
  )
}