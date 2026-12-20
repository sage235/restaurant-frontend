import { useState } from 'react'
import Badge from '@/components/ui/Badge'
import OrderStatusBadge from '@/components/shared/OrderStatusBadge'
import PriceTag from '@/components/shared/PriceTag'
import { ORDER_TYPE_LABELS } from '@/constants/orderStatus'
import { formatDateTime } from '@/utils/format'

function PaymentBadge({ order }) {
  if (order.paymentStatus === 'PAID') return <Badge tone="good">Paid</Badge>
  if (order.paymentStatus === 'REFUNDED') return <Badge>Refunded</Badge>
  return order.orderType === 'DELIVERY' ? <Badge tone="bad">Not paid</Badge> : <Badge tone="warm">Pays in person</Badge>
}

export default function ManagerOrderCard({ order, actions, busy }) {
  const [asking, setAsking] = useState(null)

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <b className="text-lg">{order.orderNumber}</b>
          <Badge>
            {ORDER_TYPE_LABELS[order.orderType]}
            {order.tableNumber ? ` · Table ${order.tableNumber}` : ''}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <PaymentBadge order={order} />
          <OrderStatusBadge status={order.status} />
        </div>
      </div>

      <p className="text-sm text-muted">
        {formatDateTime(order.createdAt)} · {order.contactName ?? 'Customer'}
        {order.contactPhone && (
          <>
            {' · '}
            <a href={`tel:${order.contactPhone}`} className="font-bold text-paprika underline">
              {order.contactPhone}
            </a>
          </>
        )}
      </p>
      {order.deliveryAddress && <p className="text-sm">Deliver to: {order.deliveryAddress}</p>}

      <ul className="flex flex-col gap-0.5">
        {order.items.map((item, index) => (
          <li key={`${item.menuItemId}-${index}`}>
            {item.quantity} × {item.menuItemName}
            {item.notes && <span className="block text-sm text-muted">Note: {item.notes}</span>}
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <PriceTag amount={order.totalAmount} className="text-lg" />
        {asking ? (
          <div className="flex w-full flex-col gap-2 rounded-xl bg-cream p-3 sm:w-auto sm:max-w-md">
            <p className="font-bold">{asking.ask}</p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  asking.run()
                  setAsking(null)
                }}
                className="min-h-11 flex-1 rounded-xl bg-paprika px-4 font-bold text-white hover:bg-paprika-dark"
              >
                Yes, {asking.label.toLowerCase()}
              </button>
              <button onClick={() => setAsking(null)} className="min-h-11 rounded-xl border-2 border-ink px-4 font-bold">
                Back
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {actions.map((action) => (
              <button
                key={action.label}
                disabled={busy}
                onClick={() => (action.ask ? setAsking(action) : action.run())}
                className={`min-h-11 rounded-xl px-5 font-bold transition-colors disabled:opacity-60 ${
                  action.primary ? 'bg-paprika text-white hover:bg-paprika-dark' : 'border-2 border-ink hover:bg-ink/5'
                }`}
              >
                {busy ? 'Saving…' : action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  )
}