import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'

const WAITING = {
  DINE_IN: 'Waiting for the server',
  TAKEAWAY: 'Waiting for the customer',
  DELIVERY: 'Waiting for a driver',
}

function due(order, now) {
  if (!order.estimatedReadyAt) return null
  const minutes = Math.round((new Date(order.estimatedReadyAt).getTime() - now) / 60000)
  return minutes >= 0 ? { text: `Due in ${minutes} min`, late: false } : { text: `Late ${-minutes} min`, late: true }
}

export default function OrderTicket({ order, now, actionLabel, onAction, busy }) {
  const type =
    order.orderType === 'DINE_IN'
      ? `Dine-in${order.tableNumber ? ` · Table ${order.tableNumber}` : ''}`
      : ORDER_TYPE_LABELS[order.orderType]
  const timing = actionLabel ? due(order, now) : null

  return (
    <article className="flex flex-col gap-3 rounded-2xl bg-espresso-card p-4">
      <div className="flex items-center justify-between gap-3">
        <b className="text-lg">{order.orderNumber}</b>
        <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold">{type}</span>
      </div>

      <ul className="flex flex-col gap-1.5 leading-snug">
        {order.items.map((item, index) => (
          <li key={`${item.menuItemId}-${index}`}>
            {item.quantity} × {item.menuItemName}
            {item.notes && <span className="block text-sm font-bold text-saffron">Note: {item.notes}</span>}
          </li>
        ))}
      </ul>

      <div className="flex items-center justify-between gap-3">
        {actionLabel ? (
          <span className={`font-bold ${timing?.late ? 'text-saffron' : ''}`}>{timing?.text}</span>
        ) : (
          <span className="font-bold text-saffron">{WAITING[order.orderType]}</span>
        )}
        {actionLabel && (
          <button
            onClick={onAction}
            disabled={busy}
            className="min-h-11 rounded-xl bg-paprika px-4 font-bold text-white transition-colors hover:bg-paprika-dark disabled:opacity-60"
          >
            {busy ? 'Saving…' : actionLabel}
          </button>
        )}
      </div>
    </article>
  )
}