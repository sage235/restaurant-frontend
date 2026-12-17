import { useMemo } from 'react'
import { useCartStore } from '@/store/cart.store'
import { useMenuItems } from '@/hooks/useMenu'

export function useCartLines() {
  const items = useCartStore((s) => s.items)
  const { data: menu } = useMenuItems()

  return useMemo(() => {
    const fresh = new Map((menu ?? []).map((m) => [m.id, m]))
    const lines = items.map((item) => {
      const current = fresh.get(item.menuItemId)
      const unavailable = menu ? !current || !current.available : false
      const price = current?.price ?? item.price
      return {
        ...item,
        name: current?.name ?? item.name,
        imageUrl: current?.imageUrl ?? item.imageUrl,
        price,
        unavailable,
        subtotal: price * item.quantity,
      }
    })
    return {
      lines,
      isEmpty: lines.length === 0,
      hasUnavailable: lines.some((l) => l.unavailable),
      total: lines.filter((l) => !l.unavailable).reduce((sum, l) => sum + l.subtotal, 0),
    }
  }, [items, menu])
}