import { useQuery } from '@tanstack/react-query'
import Skeleton from '@/components/ui/Skeleton'
import { getDeliveryCode } from '@/api/delivery.api'
import { useGuestAccess } from '@/hooks/useGuestAccess'

export default function DeliveryCodeCard({ orderId }) {
  const { guestPhone } = useGuestAccess(orderId)
  const { data: code, isPending } = useQuery({
    queryKey: ['delivery-code', String(orderId)],
    queryFn: () => getDeliveryCode(orderId, guestPhone),
    retry: false,
    // No code exists until a driver is assigned; the live update also triggers a refetch.
    refetchInterval: (q) => (q.state.data ? false : 15_000),
  })

  if (isPending) return <Skeleton className="h-36 w-full rounded-2xl" />

  if (!code) {
    return (
      <section className="rounded-2xl border border-line bg-card p-5">
        <h2 className="text-xl font-semibold">Your delivery code</h2>
        <p className="mt-1.5 text-muted">A driver will be assigned shortly. Your code will appear here.</p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl bg-espresso p-6 text-cream">
      <h2 className="text-xl font-semibold">Your delivery code</h2>
      <p className="mt-3 font-display text-5xl tracking-[0.15em]" aria-label={`Code ${code.split('').join(' ')}`}>
        {code.slice(0, 3)} {code.slice(3)}
      </p>
      <p className="mt-3 text-sm text-cream/80">
        Tell this code to the driver when your order arrives. Please don't share it before then, because it confirms the
        delivery.
      </p>
    </section>
  )
}