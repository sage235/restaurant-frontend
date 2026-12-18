import client from '@/api/client'

// Resolves to the 6-digit code. Rejects with a 404 until a driver has been assigned.
export const getDeliveryCode = (orderId, guestPhone) =>
  client
    .get(`/orders/${orderId}/delivery-code`, guestPhone ? { params: { guestPhone } } : undefined)
    .then((r) => r.data.code)