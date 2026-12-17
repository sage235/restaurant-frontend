import { Link, useNavigate } from 'react-router-dom'
import Button from '@/components/ui/Button'
import DishImage from '@/components/shared/DishImage'
import EmptyState from '@/components/shared/EmptyState'
import PriceTag from '@/components/shared/PriceTag'
import QuantityStepper from '@/modules/customer/components/QuantityStepper'
import { useCartLines } from '@/hooks/useCart'
import { useCartStore } from '@/store/cart.store'

export default function CartPage() {
  const navigate = useNavigate()
  const { lines, total, hasUnavailable, isEmpty } = useCartLines()
  const orderType = useCartStore((s) => s.orderType)
  const tableToken = useCartStore((s) => s.tableToken)
  const tableNumber = useCartStore((s) => s.tableNumber)
  const setOrderType = useCartStore((s) => s.setOrderType)
  const setQuantity = useCartStore((s) => s.setQuantity)
  const removeItem = useCartStore((s) => s.removeItem)

  const options = [
    ...(tableToken ? [{ value: 'DINE_IN', label: `Dine in · Table ${tableNumber}`, hint: 'Brought to your table' }] : []),
    { value: 'TAKEAWAY', label: 'Takeaway', hint: 'Collect and pay at the counter' },
    { value: 'DELIVERY', label: 'Delivery', hint: 'Pay online with mobile money' },
  ]

  if (isEmpty) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-10">
        <EmptyState title="Your order is empty" text="Add a few dishes from the menu to get started.">
          <Link to="/menu" className="inline-flex min-h-12 items-center rounded-full bg-paprika px-7 font-bold text-white hover:bg-paprika-dark">
            Browse the menu
          </Link>
        </EmptyState>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-5 pb-10 pt-8">
      <h1 className="text-4xl font-semibold">Your order</h1>

      <fieldset className="mt-6 flex flex-col gap-2.5">
        <legend className="mb-2 text-sm font-bold">How would you like it?</legend>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 bg-card p-4 ${
              orderType === o.value ? 'border-paprika' : 'border-line'
            }`}
          >
            <input type="radio" name="orderType" value={o.value} checked={orderType === o.value} onChange={() => setOrderType(o.value)} className="h-5 w-5 accent-paprika" />
            <span>
              <span className="block font-bold">{o.label}</span>
              <span className="block text-sm text-muted">{o.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <ul className="mt-6 flex flex-col gap-3">
        {lines.map((line) => (
          <li key={line.menuItemId} className="flex gap-4 rounded-2xl border border-line bg-card p-4">
            <DishImage src={line.imageUrl} name={line.name} className="h-16 w-16 shrink-0 rounded-xl text-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base font-semibold leading-snug">{line.name}</h2>
                <PriceTag amount={line.subtotal} className="shrink-0 text-sm" />
              </div>
              {line.notes && <p className="text-sm text-muted">Note: {line.notes}</p>}
              {line.unavailable ? (
                <p role="alert" className="text-sm font-bold text-paprika">
                  This dish is no longer available. Remove it to continue.
                </p>
              ) : (
                <QuantityStepper value={line.quantity} label={line.name} onChange={(q) => setQuantity(line.menuItemId, q)} />
              )}
              <button onClick={() => removeItem(line.menuItemId)} className="self-start text-sm font-bold text-muted underline hover:text-paprika">
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex items-center justify-between border-t border-line pt-5 text-lg">
        <span className="font-bold">Total</span>
        <PriceTag amount={total} className="text-2xl" />
      </div>
      <Button className="mt-5 w-full" disabled={hasUnavailable} onClick={() => navigate('/checkout')}>
        Continue to checkout
      </Button>
    </main>
  )
}