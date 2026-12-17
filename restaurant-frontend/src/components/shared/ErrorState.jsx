import Button from '@/components/ui/Button'
import { getErrorMessage } from '@/api/errors'

export default function ErrorState({ error, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-card px-6 py-12 text-center">
      <h2 className="text-2xl font-semibold">We couldn't load this</h2>
      <p className="max-w-sm text-muted">{getErrorMessage(error)}</p>
      {onRetry && <Button onClick={onRetry}>Try again</Button>}
    </div>
  )
}