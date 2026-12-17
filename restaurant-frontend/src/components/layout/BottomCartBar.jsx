import { Link } from 'react-router-dom'
import { selectCartCount, selectCartTotal, useCartStore } from '@/store/cart.store'
import { formatPrice } from '@/utils/format'

export default function BottomCartBar() {
  const count = useCartStore(selectCartCount)
  const total = useCartStore(selectCartTotal)

  return (
    <Link
      to="/cart"
      className="fixed inset-x-4 bottom-5 z-30 mx-auto flex min-h-14 max-w-xl items-center justify-between rounded-2xl bg-paprika px-5 font-bold text-white shadow-lg transition-colors hover:bg-paprika-dark"
    >
      <span>
        {count} {count === 1 ? 'item' : 'items'}
      </span>
      <span>View order · {formatPrice(total)}</span>
    </Link>
  )
}