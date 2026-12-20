import client from '@/api/client'

// Resolves to the 6-digit code. Rejects with a 404 until a driver has been assigned.
export const getDeliveryCode = (orderId, guestPhone) =>
  client
    .get(`/orders/${orderId}/delivery-code`, guestPhone ? { params: { guestPhone } } : undefined)
    .then((r) => r.data.code)

export const listMyDeliveries = () => client.get('/deliveries/mine').then((r) => r.data)
export const acceptDelivery = (id) => client.patch(`/deliveries/${id}/accept`).then((r) => r.data)
export const confirmDelivery = ({ id, code }) => client.patch(`/deliveries/${id}/confirm`, { code }).then((r) => r.data)

export const listAllDeliveries = () => client.get('/deliveries').then((r) => r.data)
export const assignDriver = ({ orderId, driverId }) =>
  client.post(`/orders/${orderId}/assign-driver`, { driverId }).then((r) => r.data)