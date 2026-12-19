export const orderStatusKey = (status) => ['orders', 'status', status]

// Puts an order in the list for its new status and removes it from the others.
export function placeOrder(queryClient, order, statuses) {
  statuses.forEach((status) => {
    queryClient.setQueryData(orderStatusKey(status), (old) => {
      if (!old) return old
      const without = old.filter((o) => o.id !== order.id)
      return order.status === status ? [...without, order] : without
    })
  })
}

export function patchOrder(queryClient, orderId, patch, statuses) {
  statuses.forEach((status) => {
    queryClient.setQueryData(orderStatusKey(status), (old) =>
      old?.map((o) => (o.id === orderId ? { ...o, ...patch } : o)),
    )
  })
}