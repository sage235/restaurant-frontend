import { useState } from 'react'
import PriceTag from '@/components/shared/PriceTag'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'

export default function ServerOrderCard({ order, actionLabel, onAction, busy, confirmText }) {
  const [confirming, setConfirming] = useState(false)
  const dineIn = order.orderType === 'DINE_IN'

  function handleClick() {
    if (confirmText && !confirming) setConfirming(true)
    else {
      setConfirming(false)
      onAction()
    }
  }

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-2xl font-semibold">
            {dineIn ? `Table ${order.tableNumber ?? '?'}` : (order.contactName ?? 'Customer')}
          </h3>
          <p className="text-sm text-muted">
            {order.orderNumber} · {ORDER_TYPE_LABELS[order.orderType]}
          </p>
        </div>
        <PriceTag amount={order.totalAmount} className="text-lg" />
      </div>

      <ul className="flex flex-col gap-0.5 text-sm">
        {order.items.map((item, index) => (
          <li key={`${item.menuItemId}-${index}`}>
            {item.quantity} × {item.menuItemName}
          </li>
        ))}
      </ul>

      {confirming ? (
        <div className="flex flex-col gap-2 rounded-xl bg-cream p-3">
          <p className="font-bold">{confirmText}</p>
          <div className="flex gap-2">
            <button onClick={handleClick} className="min-h-11 flex-1 rounded-xl bg-paprika px-4 font-bold text-white hover:bg-paprika-dark">
              Yes, confirm
            </button>
            <button onClick={() => setConfirming(false)} className="min-h-11 rounded-xl border-2 border-ink px-4 font-bold">
              Back
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={handleClick}
          disabled={busy}
          className="min-h-12 rounded-xl bg-paprika px-4 font-bold text-white transition-colors hover:bg-paprika-dark disabled:opacity-60"
        >
          {busy ? 'Saving…' : actionLabel}
        </button>
      )}
    </article>
  )
}