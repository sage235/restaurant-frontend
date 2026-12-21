import client from '@/api/client'

const withGuest = (guestPhone) => (guestPhone ? { params: { guestPhone } } : undefined)

export const createOrder = (payload) => client.post('/orders', payload).then((r) => r.data)

// guestPhone is how a guest proves the order is theirs; a signed-in customer needs none.
export const getOrder = (id, guestPhone) => client.get(`/orders/${id}`, withGuest(guestPhone)).then((r) => r.data)

export const cancelOrder = (id, guestPhone) =>
  client.patch(`/orders/${id}/cancel`, null, withGuest(guestPhone)).then((r) => r.data)

export const lookupGuestOrder = (orderNumber, phone) =>
  client.get('/orders/guest-lookup', { params: { orderNumber, phone } }).then((r) => r.data)

export const listOrdersByStatus = (status) => client.get('/orders', { params: { status } }).then((r) => r.data)
export const startPreparing = (id) => client.patch(`/orders/${id}/start-preparing`).then((r) => r.data)
export const markReady = (id) => client.patch(`/orders/${id}/ready`).then((r) => r.data)

export const serveOrder = (id) => client.patch(`/orders/${id}/serve`).then((r) => r.data)
export const pickUpOrder = (id) => client.patch(`/orders/${id}/pick-up`).then((r) => r.data)

export const confirmOrder = (id) => client.patch(`/orders/${id}/confirm`).then((r) => r.data)
export const rejectOrder = (id) => client.patch(`/orders/${id}/reject`).then((r) => r.data)
export const completeOrder = (id) => client.patch(`/orders/${id}/complete`).then((r) => r.data)

export const getMyOrders = () => client.get('/orders/mine').then((r) => r.data)