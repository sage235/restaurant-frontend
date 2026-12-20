// `api` is the object returned by useOrderActions(). `ask` makes the card ask for a second tap first.
export function actionsFor(order, api) {
  const paidOnline = order.paymentStatus === 'PAID'
  const toPayInPerson = order.paymentStatus === 'PENDING'

  switch (order.status) {
    case 'PENDING':
      return [
        { label: 'Confirm', primary: true, run: () => api.confirm(order.id) },
        {
          label: 'Reject',
          run: () => api.reject(order.id),
          ask: `Reject this order?${paidOnline ? ' It was paid online, so the payment will be marked for refund.' : ''}`,
        },
      ]
    case 'CONFIRMED':
    case 'PREPARING':
      return [
        {
          label: 'Cancel order',
          run: () => api.cancel(order.id),
          ask: `Cancel this order? The kitchen has already seen it.${paidOnline ? ' The payment will be marked for refund.' : ''}`,
        },
      ]
    case 'READY':
      return order.orderType === 'TAKEAWAY'
        ? [{ label: 'Mark as picked up', primary: true, run: () => api.pickUp(order.id) }]
        : []
    case 'SERVED':
    case 'PICKED_UP':
    case 'DELIVERED':
      return toPayInPerson
        ? [
            {
              label: 'Record payment',
              primary: true,
              run: () => api.recordCash(order.id),
              ask: 'Confirm that the customer has paid in full.',
            },
          ]
        : [{ label: 'Complete order', primary: true, run: () => api.complete(order.id) }]
    default:
      return []
  }
}