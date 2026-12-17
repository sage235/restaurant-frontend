import Skeleton from '@/components/ui/Skeleton'

function RowSkeleton() {
  return (
    <div className="flex gap-4 rounded-2xl border border-line bg-card p-4">
      <div className="flex flex-1 flex-col gap-2.5">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-11/12" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="mt-2 h-4 w-1/4" />
      </div>
      <Skeleton className="h-24 w-24 shrink-0 rounded-xl" />
    </div>
  )
}

export default function MenuSkeleton() {
  return (
    <div role="status" aria-label="Loading the menu">
      <div className="flex gap-2.5 pb-4">
        <Skeleton className="h-11 w-24 rounded-full" />
        <Skeleton className="h-11 w-28 rounded-full" />
        <Skeleton className="h-11 w-20 rounded-full" />
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <RowSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}