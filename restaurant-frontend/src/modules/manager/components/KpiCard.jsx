import Skeleton from '@/components/ui/Skeleton'

export default function KpiCard({ label, value, note, loading, failed }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-2xl border border-line bg-card p-5">
      <span className="text-sm text-muted">{label}</span>
      {loading ? (
        <Skeleton className="h-9 w-2/3" />
      ) : (
        <b className="font-display text-3xl">{failed ? '—' : value}</b>
      )}
      <span className="text-sm text-muted">{failed ? "Couldn't load" : loading ? '' : note}</span>
    </div>
  )
}