import { useGuestOrdersStore } from '@/store/guestOrders.store'

export function useGuestAccess(orderId) {
  const saved = useGuestOrdersStore((s) => s.orders.find((o) => String(o.orderId) === String(orderId)))
  return { guestPhone: saved?.guestPhone ?? null, isKnownGuestOrder: Boolean(saved) }
}