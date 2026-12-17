const FINAL = {
  DINE_IN: ['Served at your table', 'SERVED'],
  TAKEAWAY: ['Picked up', 'PICKED_UP'],
  DELIVERY: ['Delivered', 'DELIVERED'],
}

// Which step is "in progress" for each status. Everything before it is done.
const CURRENT_STEP = {
  PENDING: 1,
  CONFIRMED: 2,
  PREPARING: 2,
  READY: 4,
  SERVED: 5,
  PICKED_UP: 5,
  DELIVERED: 5,
  COMPLETED: 5,
}

export default function OrderTimeline({ status, orderType }) {
  const steps = [
    'Order received',
    'Confirmed',
    'In the kitchen',
    orderType === 'TAKEAWAY' ? 'Ready for pickup' : 'Ready',
    FINAL[orderType][0],
  ]
  const current = CURRENT_STEP[status] ?? 0

  return (
    <ol className="flex flex-col rounded-2xl border border-line bg-card px-5 py-3">
      {steps.map((label, index) => {
        const done = index < current
        const active = index === current
        return (
          <li key={label} className="flex items-center gap-4 py-2.5" aria-current={active ? 'step' : undefined}>
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                done
                  ? 'border-paprika bg-paprika text-white'
                  : active
                    ? 'border-saffron bg-card'
                    : 'border-line bg-card'
              }`}
            >
              {done ? '✓' : ''}
            </span>
            <span className={done || active ? (active ? 'font-bold' : 'font-medium') : 'text-muted'}>
              {label}
              <span className="sr-only">{done ? ' (done)' : active ? ' (now)' : ' (not yet)'}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}